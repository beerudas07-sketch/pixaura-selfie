import { Feather } from "@expo/vector-icons";
import Constants from "expo-constants";
import { Stack, router } from "expo-router";
import React from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";

function InfoRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  const colors = useColors();

  return (
    <View style={[styles.infoRow, { borderBottomColor: colors.border }]}>
      <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>
        {label}
      </Text>
      <Text style={[styles.infoValue, { color: colors.foreground }]}>
        {value}
      </Text>
    </View>
  );
}

export default function AboutScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const webInsetTop = Platform.OS === "web" ? 20 : 0;

  const appVersion = Constants.expoConfig?.version ?? "1.0.0";
  const versionCode =
    Constants.expoConfig?.android?.versionCode?.toString() ?? "1";
  const packageName = Constants.expoConfig?.android?.package ?? "com.roytech.pixauraselfie";

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Stack.Screen options={{ headerShown: false }} />

      <View
        style={[
          styles.header,
          { paddingTop: insets.top + webInsetTop + 16 },
        ]}
      >
        <Pressable
          testID="button-back"
          onPress={() => router.back()}
          hitSlop={12}
          style={[styles.backButton, { backgroundColor: colors.secondary }]}
        >
          <Feather name="arrow-left" size={20} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>
          About
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + 32 },
        ]}
      >
        <View style={styles.brandBlock}>
          <View
            style={[styles.logoBadge, { backgroundColor: colors.primary }]}
          >
            <Feather name="camera" size={30} color="#FFFFFF" />
          </View>
          <Text style={[styles.appName, { color: colors.foreground }]}>
            PixAura Selfie
          </Text>
          <Text style={[styles.tagline, { color: colors.mutedForeground }]}>
            Capture. Preview. Share.
          </Text>
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <InfoRow label="Version" value={appVersion} />
          <InfoRow label="Build" value={versionCode} />
          <InfoRow label="Package" value={packageName} />
          <View style={[styles.infoRow, { borderBottomWidth: 0 }]}>
            <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>
              Platform
            </Text>
            <Text style={[styles.infoValue, { color: colors.foreground }]}>
              {Platform.OS === "android" ? "Android" : Platform.OS}
            </Text>
          </View>
        </View>

        <Text style={[styles.description, { color: colors.mutedForeground }]}>
          PixAura Selfie lets you take front-camera selfies or pick photos
          from your gallery, apply quick filters, save them to your device,
          and share them with friends in a couple of taps.
        </Text>

        <Text style={[styles.footer, { color: colors.mutedForeground }]}>
          © {new Date().getFullYear()} RoyTech. All rights reserved.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
  },
  headerSpacer: {
    width: 40,
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  brandBlock: {
    alignItems: "center",
    marginBottom: 28,
  },
  logoBadge: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  appName: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.4,
  },
  tagline: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    marginTop: 4,
  },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 18,
    marginBottom: 24,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  infoLabel: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  infoValue: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  description: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    lineHeight: 21,
    textAlign: "center",
    marginBottom: 20,
  },
  footer: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
});
