import { CameraView, useCameraPermissions } from "expo-camera";
import { ImageManipulator } from "expo-image-manipulator";
import { useRef, useState } from "react";
import {
  Button,
  Dimensions,
  LayoutChangeEvent,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import RevenueCatUI from "react-native-purchases-ui";

const SUBJECTS = ["SCIENCE", "MATH", "GENERAL", "HISTORY", "LANGUAGE"];
const SCREEN_WIDTH = Dimensions.get("window").width;

export function CameraCapture() {
  const [permission, requestPermission] = useCameraPermissions();
  const [subject, setSubject] = useState("SCIENCE");
  const [uri, setUri] = useState<string | null>(null);
  const cameraRef = useRef<CameraView>(null);
  const scrollViewRef = useRef<ScrollView>(null);
  const itemPositions = useRef<{ [key: string]: { x: number; width: number } }>(
    {}
  );
  const contentWidth = useRef(0);
  const viewfinderLayout = useRef<{
    x: number;
    y: number;
    width: number;
    height: number;
  }>({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
  });

  const handleSelectSubject = (s: string) => {
    setSubject(s);
    scrollToCenter(s);
  };

  const scrollToCenter = (s: string) => {
    const pos = itemPositions.current[s];
    if (pos && scrollViewRef.current) {
      // Calculate offset to center the item, clamped to valid scroll range
      const centerOffset = pos.x + pos.width / 2 - SCREEN_WIDTH / 2;
      const maxScroll = Math.max(0, contentWidth.current - SCREEN_WIDTH);
      const clampedOffset = Math.max(0, Math.min(centerOffset, maxScroll));
      scrollViewRef.current.scrollTo({ x: clampedOffset, animated: true });
    }
  };

  const handleItemLayout = (s: string, event: LayoutChangeEvent) => {
    const { x, width } = event.nativeEvent.layout;
    itemPositions.current[s] = { x, width };
  };

  const handleContentSizeChange = (width: number) => {
    contentWidth.current = width;
  };

  if (!permission) {
    return <View />;
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>
          We need your permission to show the camera
        </Text>
        <Button onPress={requestPermission} title="grant permission" />
      </View>
    );
  }

  const handleCapture = async () => {
    if (cameraRef.current) {
      const photo = await cameraRef.current.takePictureAsync();
      const { width: photoWidth, height: photoHeight } = photo;

      // Get screen dimensions
      const screenHeight = Dimensions.get("window").height;
      const screenWidth = Dimensions.get("window").width;

      // Calculate scale ratio between photo and screen
      const scaleX = photoWidth / screenWidth;
      const scaleY = photoHeight / screenHeight;

      const cropX = viewfinderLayout.current.x * scaleX;
      const cropY = viewfinderLayout.current.y * scaleY;
      const cropWidth = viewfinderLayout.current.width * scaleX;
      const cropHeight = viewfinderLayout.current.height * scaleY;

      const croppedPhoto = await ImageManipulator.manipulateAsync(photo.uri, [
        { crop: { x: cropX, y: cropY, width: cropWidth, height: cropHeight } },
      ]);
      setUri(croppedPhoto.uri);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <CameraView style={styles.camera} facing="back" ref={cameraRef} />

      {/* Dark overlay with cutout */}
      <View
        style={styles.overlay /* class: 'absolute inset-0' */}
        pointerEvents="none"
      >
        {/* Top dark section */}
        <View
          style={styles.topOverlay /* class: 'h-80 w-full bg-black/60' */}
        />

        {/* Middle section with cutout */}
        <View style={styles.row /* class: 'flex-row' */}>
          {/* Left dark section */}
          <View
            style={[
              styles.sideOverlay /* class: 'w-[5%] border-white bg-black/60' */,
              { height: 200 },
            ]}
          />

          {/* Clear cutout area (no overlay) */}
          <View
            style={[
              styles.cutout /* class: 'w-[90%] rounded-sm border-2 border-white' */,
              { height: 200 },
            ]}
            onLayout={(e) => {
              const { x, y, width, height } = e.nativeEvent.layout;
              viewfinderLayout.current = { x, y, width, height };
              console.log(x, y, width, height);
            }}
          />

          {/* Right dark section */}
          <View
            style={[
              styles.sideOverlay /* class: 'w-[5%] bg-black/60' */,
              { height: 200 },
            ]}
          />
        </View>

        {/* Bottom dark section */}
        <View style={styles.bottomOverlay /* class: 'flex-1 bg-black/60' */} />
      </View>

      {/* Bottom controls container */}
      <View
        style={
          styles.bottomControls /* class: 'absolute bottom-0 left-0 right-0 items-center pb-12' */
        }
      >
        {/* Subject selector */}
        <View style={styles.subjectWrapper /* class: 'mb-6 w-full' */}>
          <ScrollView
            ref={scrollViewRef}
            horizontal
            showsHorizontalScrollIndicator={false}
            onContentSizeChange={handleContentSizeChange}
            contentContainerStyle={{ paddingHorizontal: 16 }}
          >
            <View
              style={
                styles.subjectRow /* class: 'flex-row items-center gap-3' */
              }
            >
              {SUBJECTS.map((s) => {
                const isSelected = subject === s;
                return (
                  <TouchableOpacity
                    key={s}
                    onLayout={(e) => handleItemLayout(s, e)}
                    onPress={() => handleSelectSubject(s)}
                    style={[
                      styles.subjectButton /* class: 'rounded-full px-4 py-2' */,
                      isSelected
                        ? styles.subjectButtonSelected /* 'bg-emerald-500' */
                        : styles.subjectButtonUnselected /* 'bg-transparent' */,
                    ]}
                  >
                    <Text
                      style={[
                        styles.subjectText /* class: 'text-lg font-bold' */,
                        isSelected
                          ? styles.subjectTextSelected /* 'text-white' */
                          : styles.subjectTextUnselected /* 'text-white/60' */,
                      ]}
                    >
                      {s}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>
        </View>
        {/* Implement paywall logic later */}
        {/* Capture button */}
        <TouchableOpacity
          style={
            styles.captureButton /* class: 'h-20 w-20 items-center justify-center rounded-full border-4 border-white' */
          }
          onPress={async () => {
            try {
              const result = await RevenueCatUI.presentPaywallIfNeeded({
                requiredEntitlementIdentifier: "pro",
              });

              /* if (result === PAYWALL_RESULT.PURCHASED || result === PAYWALL_RESULT.RESTORED) {
                console.log('User purchased or restored');
              } else {
              } */

              handleCapture();
            } catch (error) {
              console.error(error);
            }
          }}
        >
          <View
            style={
              styles.captureInner /* class: 'h-16 w-16 rounded-full bg-white' */
            }
          />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "black",
  },
  message: {
    textAlign: "center",
    paddingBottom: 10,
  },
  camera: {
    flex: 1,
  },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  topOverlay: {
    height: 320,
    width: "100%",
    backgroundColor: "rgba(0, 0, 0, 0.6)",
  },
  row: {
    flexDirection: "row",
  },
  sideOverlay: {
    width: "5%",
    borderColor: "white",
    backgroundColor: "rgba(0, 0, 0, 0.6)",
  },
  cutout: {
    width: "90%",
    borderRadius: 2,
    borderWidth: 2,
    borderColor: "white",
  },
  bottomOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
  },
  bottomControls: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: "center",
    paddingBottom: 48,
  },
  subjectWrapper: {
    marginBottom: 24,
    width: "100%",
  },
  subjectRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  subjectButton: {
    borderRadius: 9999,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  subjectButtonSelected: {
    backgroundColor: "#10b981",
  },
  subjectButtonUnselected: {
    backgroundColor: "transparent",
  },
  subjectText: {
    fontSize: 18,
    fontWeight: "bold",
  },
  subjectTextSelected: {
    color: "white",
  },
  subjectTextUnselected: {
    color: "rgba(255, 255, 255, 0.6)",
  },
  captureButton: {
    height: 80,
    width: 80,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 9999,
    borderWidth: 4,
    borderColor: "white",
  },
  captureInner: {
    height: 64,
    width: 64,
    borderRadius: 9999,
    backgroundColor: "white",
  },
});
