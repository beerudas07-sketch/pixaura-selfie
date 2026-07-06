import { Feather } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import * as MediaLibrary from "expo-media-library";
import { router } from "expo-router";
import * as Sharing from "expo-sharing";
import { StatusBar } from "expo-status-bar";
import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, {
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { captureRef } from "react-native-view-shot";

import { useColors } from "@/hooks/useColors";

type FilterId = "none" | "grayscale" | "bright" | "dim";

type FilterOption = {
  id: FilterId;
  label: string;
  icon: keyof typeof Feather.glyphMap;
  style: object;
};

const FILTERS: FilterOption[] = [
  { id: "none", label: "Original", icon: "square", style: {} },
  {
    id: "grayscale",
    label: "Grayscale",
    icon: "circle",
    style: { filter: [{ grayscale: 1 }] },
  },
  {
    id: "bright",
    label: "Bright",
    icon: "sun",
    style: { filter: [{ brightness: 1.35 }] },
  },
  {
    id: "dim",
    label: "Dim",
    icon: "moon",
    style: { filter: [{ brightness: 0.7 }] },
  },
];

type ActionButtonProps = {
  label: string;
  icon: keyof typeof Feather.glyphMap;
  onPress: () => void;
  variant: "primary" | "secondary" | "accent";
  disabled?: boolean;
};

function ActionButton({
  label,
  icon,
  onPress,
  variant,
  disabled,
}: ActionButtonProps) {
  const colors = useColors();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const backgroundColor =
    variant === "primary"
      ? colors.primary
      : variant === "accent"
        ? colors.accent
        : colors.secondary;

  const textColor =
    variant === "secondary" ? colors.secondaryForeground : "#FFFFFF";

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        testID={`button-${label.toLowerCase().replace(/\s+/g, "-")}`}
        disabled={disabled}
        onPressIn={() => {
          scale.value = withTiming(0.96, { duration: 100 });
        }}
        onPressOut={() => {
          scale.value = withTiming(1, { duration: 150 });
        }}
        onPress={onPress}
        style={[
          styles.button,
          {
            backgroundColor,
            opacity: disabled ? 0.5 : 1,
            borderWidth: variant === "secondary" ? 1 : 0,
            borderColor: colors.border,
          },
        ]}
      >
        <Feather name={icon} size={20} color={textColor} />
        <Text style={[styles.buttonText, { color: textColor }]}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}

function FilterChip({
  option,
  isActive,
  onPress,
}: {
  option: FilterOption;
  isActive: boolean;
  onPress: () => void;
}) {
  const colors = useColors();

  return (
    <Pressable
      testID={`filter-${option.id}`}
      onPress={onPress}
      style={[
        styles.filterChip,
        {
          backgroundColor: isActive ? colors.primary : colors.card,
          borderColor: isActive ? colors.primary : colors.border,
        },
      ]}
    >
      <Feather
        name={option.icon}
        size={14}
        color={isActive ? "#FFFFFF" : colors.mutedForeground}
      />
      <Text
        style={[
          styles.filterChipText,
          { color: isActive ? "#FFFFFF" : colors.mutedForeground },
        ]}
      >
        {option.label}
      </Text>
    </Pressable>
  );
}

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [isSharing, setIsSharing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [activeFilter, setActiveFilter] = useState<FilterId>("none");
  const captureViewRef = useRef<View>(null);

  const activeFilterStyle =
    FILTERS.find((f) => f.id === activeFilter)?.style ?? {};

  const requestCameraPermission = async () => {
    const { status, canAskAgain } =
      await ImagePicker.getCameraPermissionsAsync();

    if (status === ImagePicker.PermissionStatus.GRANTED) return true;

    if (!canAskAgain && status === ImagePicker.PermissionStatus.DENIED) {
      Alert.alert(
        "Camera Access Needed",
        "Please enable camera access in your device settings to take a selfie.",
      );
      return false;
    }

    const { status: newStatus } =
      await ImagePicker.requestCameraPermissionsAsync();
    if (newStatus !== ImagePicker.PermissionStatus.GRANTED) {
      Alert.alert(
        "Camera Access Needed",
        "PixAura Selfie needs camera access to take your photo.",
      );
      return false;
    }
    return true;
  };

  const requestGalleryPermission = async () => {
    const { status, canAskAgain } =
      await ImagePicker.getMediaLibraryPermissionsAsync();

    if (status === ImagePicker.PermissionStatus.GRANTED) return true;

    if (!canAskAgain && status === ImagePicker.PermissionStatus.DENIED) {
      Alert.alert(
        "Photos Access Needed",
        "Please enable photo library access in your device settings to choose a photo.",
      );
      return false;
    }

    const { status: newStatus } =
      await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (newStatus !== ImagePicker.PermissionStatus.GRANTED) {
      Alert.alert(
        "Photos Access Needed",
        "PixAura Selfie needs access to your photo library to choose a photo.",
      );
      return false;
    }
    return true;
  };

  const handleTakeSelfie = async () => {
    const granted = await requestCameraPermission();
    if (!granted) return;

    try {
      const result = await ImagePicker.launchCameraAsync({
        cameraType: ImagePicker.CameraType.front,
        mediaTypes: ["images"],
        quality: 0.9,
        allowsEditing: true,
        aspect: [1, 1],
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setPhotoUri(result.assets[0].uri);
        setActiveFilter("none");
      }
    } catch {
      Alert.alert("Something went wrong", "Could not open the camera. Please try again.");
    }
  };

  const handleChooseFromGallery = async () => {
    const granted = await requestGalleryPermission();
    if (!granted) return;

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        quality: 0.9,
        allowsEditing: true,
        aspect: [1, 1],
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setPhotoUri(result.assets[0].uri);
        setActiveFilter("none");
      }
    } catch {
      Alert.alert(
        "Something went wrong",
        "Could not open the gallery. Please try again.",
      );
    }
  };

  const requestSaveToGalleryPermission = async () => {
    const { status, canAskAgain } =
      await MediaLibrary.getPermissionsAsync(false, ["photo"]);

    if (status === MediaLibrary.PermissionStatus.GRANTED) return true;

    if (!canAskAgain && status === MediaLibrary.PermissionStatus.DENIED) {
      Alert.alert(
        "Photos Access Needed",
        "Please enable photo library access in your device settings to save your selfie.",
      );
      return false;
    }

    const { status: newStatus } = await MediaLibrary.requestPermissionsAsync(
      false,
      ["photo"],
    );
    if (newStatus !== MediaLibrary.PermissionStatus.GRANTED) {
      Alert.alert(
        "Photos Access Needed",
        "PixAura Selfie needs access to your photo library to save your selfie.",
      );
      return false;
    }
    return true;
  };

  const handleSaveToGallery = async () => {
    if (!photoUri) return;

    const granted = await requestSaveToGalleryPermission();
    if (!granted) return;

    setIsSaving(true);
    try {
      let saveUri = photoUri;

      if (activeFilter !== "none" && captureViewRef.current) {
        try {
          saveUri = await captureRef(captureViewRef, {
            format: "jpg",
            quality: 0.92,
          });
        } catch {
          saveUri = photoUri;
        }
      }

      await MediaLibrary.saveToLibraryAsync(saveUri);
      Alert.alert("Saved", "Your selfie has been saved to your gallery.");
    } catch {
      Alert.alert(
        "Something went wrong",
        "Could not save the photo. Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleShare = async () => {
    if (!photoUri) return;

    setIsSharing(true);
    try {
      const canShare = await Sharing.isAvailableAsync();
      if (!canShare) {
        Alert.alert(
          "Sharing Unavailable",
          "Sharing isn't available on this device.",
        );
        return;
      }

      let shareUri = photoUri;

      if (activeFilter !== "none" && captureViewRef.current) {
        try {
          shareUri = await captureRef(captureViewRef, {
            format: "jpg",
            quality: 0.92,
          });
        } catch {
          shareUri = photoUri;
        }
      }

      await Sharing.shareAsync(shareUri, {
        mimeType: "image/jpeg",
        dialogTitle: "Share your PixAura selfie",
      });
    } catch {
      Alert.alert("Something went wrong", "Could not share the photo. Please try again.");
    } finally {
      setIsSharing(false);
    }
  };

  const webInsetTop = Platform.OS === "web" ? 67 : 0;
  const webInsetBottom = Platform.OS === "web" ? 34 : 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style="dark" />
      <View
        style={[
          styles.header,
          { paddingTop: insets.top + webInsetTop + 20 },
        ]}
      >
        <Pressable
          testID="button-about"
          onPress={() => router.push("/about")}
          hitSlop={12}
          style={[styles.aboutButton, { backgroundColor: colors.secondary }]}
        >
          <Feather name="info" size={18} color={colors.mutedForeground} />
        </Pressable>
        <View
          style={[
            styles.logoBadge,
            { backgroundColor: colors.primary },
          ]}
        >
          <Feather name="camera" size={22} color="#FFFFFF" />
        </View>
        <Text style={[styles.title, { color: colors.foreground }]}>
          PixAura Selfie
        </Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          Capture. Preview. Share.
        </Text>
      </View>

      <View style={styles.previewSection}>
        <View
          style={[
            styles.previewFrame,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
            },
          ]}
        >
          {photoUri ? (
            <Animated.View
              key={photoUri}
              entering={FadeIn.duration(300)}
              style={StyleSheet.absoluteFill}
            >
              <View ref={captureViewRef} collapsable={false} style={StyleSheet.absoluteFill}>
                <Image
                  source={{ uri: photoUri }}
                  style={[styles.previewImage, activeFilterStyle]}
                  testID="image-preview"
                />
              </View>
            </Animated.View>
          ) : (
            <View style={styles.emptyState} testID="empty-preview">
              <View
                style={[
                  styles.emptyIconCircle,
                  { backgroundColor: colors.secondary },
                ]}
              >
                <Feather
                  name="image"
                  size={28}
                  color={colors.mutedForeground}
                />
              </View>
              <Text
                style={[styles.emptyText, { color: colors.mutedForeground }]}
              >
                Your photo will appear here
              </Text>
            </View>
          )}
        </View>

        {photoUri && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}
            style={styles.filterScroll}
          >
            {FILTERS.map((option) => (
              <FilterChip
                key={option.id}
                option={option}
                isActive={activeFilter === option.id}
                onPress={() => setActiveFilter(option.id)}
              />
            ))}
          </ScrollView>
        )}
      </View>

      <View
        style={[
          styles.actions,
          { paddingBottom: insets.bottom + webInsetBottom + 24 },
        ]}
      >
        <ActionButton
          label="Take Selfie"
          icon="camera"
          variant="primary"
          onPress={handleTakeSelfie}
        />
        <ActionButton
          label="Choose From Gallery"
          icon="image"
          variant="secondary"
          onPress={handleChooseFromGallery}
        />
        <ActionButton
          label={isSaving ? "Saving..." : "Save to Device"}
          icon="download"
          variant="secondary"
          disabled={!photoUri || isSaving}
          onPress={handleSaveToGallery}
        />
        <ActionButton
          label={isSharing ? "Sharing..." : "Share Photo"}
          icon="share-2"
          variant="accent"
          disabled={!photoUri || isSharing}
          onPress={handleShare}
        />
        {(isSharing || isSaving) && (
          <ActivityIndicator
            style={styles.spinner}
            color={colors.accent}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    alignItems: "center",
    paddingHorizontal: 24,
    paddingBottom: 8,
  },
  aboutButton: {
    position: "absolute",
    right: 24,
    top: 20,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
  logoBadge: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  title: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    marginTop: 4,
  },
  previewSection: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 20,
    justifyContent: "center",
  },
  previewFrame: {
    width: "100%",
    aspectRatio: 1,
    borderRadius: 24,
    borderWidth: 1,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  previewImage: {
    width: "100%",
    height: "100%",
  },
  emptyState: {
    alignItems: "center",
    gap: 12,
  },
  emptyIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  filterScroll: {
    marginTop: 16,
  },
  filterRow: {
    gap: 10,
    paddingRight: 4,
  },
  filterChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
  },
  filterChipText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  actions: {
    paddingHorizontal: 24,
    gap: 12,
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    height: 56,
    borderRadius: 16,
  },
  buttonText: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  spinner: {
    marginTop: 4,
  },
});
