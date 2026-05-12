import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import { authApi } from "../api/authApi";
import { getApiErrorMessage, isUnauthorizedError } from "../api/client";
import { AppButton } from "../components/AppButton";
import { Card } from "../components/Card";
import { LoadingState } from "../components/LoadingState";
import { Screen } from "../components/Screen";
import { colors } from "../constants/colors";
import { spacing } from "../constants/spacing";
import { typography } from "../constants/typography";
import { User } from "../types/auth";
import { removeAuthTokens } from "../utils/auth";

export default function HomeScreen() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const fetchMe = async () => {
      try {
        const currentUser = await authApi.me();

        if (mounted) {
          setUser(currentUser);
        }
      } catch (error: unknown) {
        if (isUnauthorizedError(error)) {
          await removeAuthTokens();

          Alert.alert("Phiên đăng nhập hết hạn", "Vui lòng đăng nhập lại.");
          router.replace("/login");

          return;
        }

        Alert.alert(
          "Lỗi",
          getApiErrorMessage(error, "Không thể lấy thông tin user."),
        );
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    void fetchMe();

    return () => {
      mounted = false;
    };
  }, [router]);

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch {
    } finally {
      await removeAuthTokens();
      router.replace("/login");
    }
  };

  if (loading) {
    return (
      <Screen>
        <LoadingState message="Đang tải thông tin tài khoản..." />
      </Screen>
    );
  }

  return (
    <Screen contentStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>Auction House</Text>
        <Text style={styles.subtitle}>Welcome, {user?.name || "User"}</Text>
      </View>

      <Card style={styles.card}>
        <Text style={styles.cardTitle}>Profile details</Text>
        <Text style={styles.text}>Email: {user?.email || "..."}</Text>
        <Text style={styles.text}>Role: {user?.role || "user"}</Text>
      </Card>

      <AppButton title="Logout" onPress={handleLogout} variant="danger" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    justifyContent: "center",
  },
  header: {
    marginBottom: spacing.xl,
  },
  title: {
    color: colors.text,
    fontSize: typography.title,
    fontWeight: "900",
  },
  subtitle: {
    color: colors.muted,
    fontSize: typography.body,
    marginTop: spacing.sm,
  },
  card: {
    marginBottom: spacing.lg,
  },
  cardTitle: {
    color: colors.text,
    fontSize: typography.subheading,
    fontWeight: "800",
    marginBottom: spacing.sm,
  },
  text: {
    color: colors.muted,
    fontSize: typography.body,
    lineHeight: 24,
  },
});
