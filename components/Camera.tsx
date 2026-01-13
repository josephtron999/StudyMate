import { CameraView, useCameraPermissions } from "expo-camera";
import { File } from "expo-file-system/next";
import { ImageManipulator } from "expo-image-manipulator";
import { useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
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
import Katex from "react-native-katex";
import Markdown from "react-native-markdown-display";
import RevenueCatUI from "react-native-purchases-ui";

// TODO: Replace with your actual Supabase URL and anon key
const SUPABASE_URL = "https://tpqphebvpynplzqbzxqk.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRwcXBoZWJ2cHlucGx6cWJ6eHFrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjcxMzMxMjAsImV4cCI6MjA4MjcwOTEyMH0.KiRlD9_x6bx5gTNy5hDuwTYD6BCg2G_lQgVhJHD1JXs";

const SUBJECTS = ["SCIENCE", "MATH", "GENERAL", "HISTORY", "LANGUAGE"];
const SCREEN_WIDTH = Dimensions.get("window").width;

// Component to render text with inline LaTeX math expressions
function MathText({ content }: { content: string }) {
  // Split content by math delimiters: $$...$$ for block, $...$ for inline
  const parts: {
    type: "text" | "inline-math" | "block-math";
    content: string;
  }[] = [];

  // Combined regex to match both block ($$...$$) and inline ($...$) math
  const combinedRegex = /(\$\$[\s\S]*?\$\$|\$[^\$\n]+?\$)/g;

  let lastIndex = 0;
  let match;

  while ((match = combinedRegex.exec(content)) !== null) {
    // Add text before this match
    if (match.index > lastIndex) {
      parts.push({
        type: "text",
        content: content.slice(lastIndex, match.index),
      });
    }

    // Determine if it's block or inline math
    const mathContent = match[0];
    if (mathContent.startsWith("$$")) {
      parts.push({
        type: "block-math",
        content: mathContent.slice(2, -2).trim(),
      });
    } else {
      parts.push({
        type: "inline-math",
        content: mathContent.slice(1, -1).trim(),
      });
    }

    lastIndex = match.index + match[0].length;
  }

  // Add remaining text
  if (lastIndex < content.length) {
    parts.push({
      type: "text",
      content: content.slice(lastIndex),
    });
  }

  // If no math found, just render markdown
  if (parts.length === 0 || (parts.length === 1 && parts[0].type === "text")) {
    return <Markdown style={markdownStyles}>{content}</Markdown>;
  }

  return (
    <View>
      {parts.map((part, index) => {
        if (part.type === "text") {
          return (
            <Markdown key={index} style={markdownStyles}>
              {part.content}
            </Markdown>
          );
        } else if (part.type === "inline-math") {
          return (
            <View key={index} style={mathTextStyles.inlineMathContainer}>
              <Katex
                expression={part.content}
                displayMode={false}
                throwOnError={false}
                colorIsTextColor
                style={mathTextStyles.katex}
              />
            </View>
          );
        } else {
          // Block math - render on its own line
          return (
            <View key={index} style={mathTextStyles.blockMathContainer}>
              <Katex
                expression={part.content}
                displayMode={true}
                throwOnError={false}
                colorIsTextColor
                style={mathTextStyles.katex}
              />
            </View>
          );
        }
      })}
    </View>
  );
}

const mathTextStyles = StyleSheet.create({
  inlineMathContainer: {
    marginVertical: 4,
  },
  blockMathContainer: {
    width: "100%",
    alignItems: "center",
    marginVertical: 12,
  },
  katex: {
    backgroundColor: "transparent",
  },
});

export function CameraCapture() {
  const [permission, requestPermission] = useCameraPermissions();
  const [subject, setSubject] = useState("SCIENCE");
  const [uri, setUri] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [answer, setAnswer] = useState<string | null>(null);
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

  const analyzePhoto = async (imageUri: string) => {
    try {
      setIsAnalyzing(true);
      setAnswer(null);

      // Convert image to base64 using new File API
      const file = new File(imageUri);
      const base64 = await file.base64();

      const response = await fetch(
        `${SUPABASE_URL}/functions/v1/analyze-photo`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          },
          body: JSON.stringify({
            imageBase64: base64,
            subject: subject,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to analyze image");
      }

      setAnswer(data.answer);
    } catch (error) {
      console.error("Analysis error:", error);
      Alert.alert("Error", "Failed to analyze the image. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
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

      // The camera preview fills the screen (flex: 1), so we need to account for
      // how the photo maps to the screen. The photo aspect ratio may differ from screen.
      const screenAspect = screenWidth / screenHeight;
      const photoAspect = photoWidth / photoHeight;

      let scaleX: number;
      let scaleY: number;
      let offsetX = 0;
      let offsetY = 0;

      if (photoAspect > screenAspect) {
        // Photo is wider - it will be cropped on the sides in the preview
        // The preview shows the full height, width is cropped
        scaleY = photoHeight / screenHeight;
        scaleX = scaleY; // Maintain aspect ratio
        offsetX = (photoWidth - screenWidth * scaleX) / 2;
      } else {
        // Photo is taller - it will be cropped on top/bottom in the preview
        // The preview shows the full width, height is cropped
        scaleX = photoWidth / screenWidth;
        scaleY = scaleX; // Maintain aspect ratio
        offsetY = (photoHeight - screenHeight * scaleY) / 2;
      }

      const cropX = Math.max(0, viewfinderLayout.current.x * scaleX + offsetX);
      const cropY = Math.max(0, viewfinderLayout.current.y * scaleY + offsetY);
      const cropWidth = Math.min(
        viewfinderLayout.current.width * scaleX,
        photoWidth - cropX
      );
      const cropHeight = Math.min(
        viewfinderLayout.current.height * scaleY,
        photoHeight - cropY
      );

      console.log("Photo dimensions:", photoWidth, photoHeight);
      console.log("Screen dimensions:", screenWidth, screenHeight);
      console.log("Viewfinder:", viewfinderLayout.current);
      console.log("Crop region:", { cropX, cropY, cropWidth, cropHeight });

      const imageRef = await ImageManipulator.manipulate(photo.uri)
        .crop({
          originX: Math.round(cropX),
          originY: Math.round(cropY),
          width: Math.round(cropWidth),
          height: Math.round(cropHeight),
        })
        .renderAsync();
      const savedImage = await imageRef.saveAsync();
      setUri(savedImage.uri);

      // Analyze the photo with Gemini
      await analyzePhoto(savedImage.uri);
    }
  };

  // Reset to camera view
  const handleRetake = () => {
    setUri(null);
    setAnswer(null);
  };

  // Show results view if we have an answer or are analyzing
  if (uri && (isAnalyzing || answer)) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" />
        <ScrollView
          style={styles.resultsContainer}
          contentContainerStyle={styles.resultsContent}
        >
          {isAnalyzing ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#10b981" />
              <Text style={styles.loadingText}>Analyzing your question...</Text>
            </View>
          ) : (
            <>
              <Text style={styles.subjectLabel}>{subject}</Text>
              <MathText content={answer || ""} />
            </>
          )}
        </ScrollView>
        <View style={styles.retakeButtonContainer}>
          <TouchableOpacity style={styles.retakeButton} onPress={handleRetake}>
            <Text style={styles.retakeButtonText}>Take Another Photo</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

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
              // Use measureInWindow to get absolute screen coordinates
              e.target.measureInWindow((x, y, width, height) => {
                viewfinderLayout.current = { x, y, width, height };
                console.log("Viewfinder position:", x, y, width, height);
              });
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

const markdownStyles = {
  body: {
    color: "white",
    fontSize: 16,
    lineHeight: 26,
  },
  heading1: {
    color: "white",
    fontSize: 24,
    fontWeight: "bold" as const,
    marginBottom: 12,
    marginTop: 16,
  },
  heading2: {
    color: "white",
    fontSize: 20,
    fontWeight: "bold" as const,
    marginBottom: 10,
    marginTop: 14,
  },
  heading3: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold" as const,
    marginBottom: 8,
    marginTop: 12,
  },
  strong: {
    fontWeight: "bold" as const,
    color: "white",
  },
  em: {
    fontStyle: "italic" as const,
    color: "white",
  },
  bullet_list: {
    marginVertical: 8,
  },
  ordered_list: {
    marginVertical: 8,
  },
  list_item: {
    marginVertical: 4,
  },
  code_inline: {
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    color: "#10b981",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    fontFamily: "monospace",
  },
  code_block: {
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    color: "#10b981",
    padding: 12,
    borderRadius: 8,
    fontFamily: "monospace",
    marginVertical: 8,
  },
  fence: {
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    color: "#10b981",
    padding: 12,
    borderRadius: 8,
    fontFamily: "monospace",
    marginVertical: 8,
  },
  blockquote: {
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderLeftColor: "#10b981",
    borderLeftWidth: 4,
    paddingLeft: 12,
    paddingVertical: 8,
    marginVertical: 8,
  },
  link: {
    color: "#10b981",
    textDecorationLine: "underline" as const,
  },
  paragraph: {
    marginVertical: 8,
  },
};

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
  resultsContainer: {
    flex: 1,
    backgroundColor: "#111",
  },
  resultsContent: {
    padding: 20,
    paddingTop: 60,
    paddingBottom: 100,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 200,
  },
  loadingText: {
    color: "white",
    fontSize: 18,
    marginTop: 16,
  },
  subjectLabel: {
    color: "#10b981",
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 12,
    letterSpacing: 1,
  },
  answerText: {
    color: "white",
    fontSize: 16,
    lineHeight: 26,
  },
  retakeButtonContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    paddingBottom: 40,
    backgroundColor: "#111",
  },
  retakeButton: {
    backgroundColor: "#10b981",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  retakeButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
});
