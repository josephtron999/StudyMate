import { router } from "expo-router";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { BackArrow } from "@/components/BackArrow";
import { useAsyncStorage } from "@/lib/AsyncStorage";
import { questions } from "@/lib/data/questions";

const Slide = () => {
  const [storedQuestion, setCurrentQuestion] = useAsyncStorage(
    "currentQuestion",
    0
  );
  const [answers, setAnswers] = useAsyncStorage("answers", [] as string[]);
  const [selectedAnswer, setSelectedAnswer] = React.useState<string | null>(
    null
  );

  // Ensure currentQuestion is within valid bounds
  const currentQuestion = Math.max(
    0,
    Math.min(storedQuestion, questions.length - 1)
  );
  const question = questions[currentQuestion];

  const progress = ((currentQuestion + 1) / questions.length) * 100;

  // Show loading state if question data isn't ready yet
  if (!question) {
    return (
      <View
        style={
          styles.loadingContainer /* class: 'flex-1 items-center justify-center bg-slate-50' */
        }
      >
        <Text style={styles.loadingText /* class: 'text-slate-500' */}>
          Loading...
        </Text>
      </View>
    );
  }

  const handleAnswer = (answer: string) => {
    setSelectedAnswer(answer);
  };

  const handleBack = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
      setSelectedAnswer(null);
    } else {
      router.back();
    }
  };

  const handleNext = () => {
    if (selectedAnswer) {
      const newAnswers = [...answers];
      newAnswers[currentQuestion] = selectedAnswer;
      setAnswers(newAnswers);
    }

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedAnswer(null);
    } else {
      router.push("/camera");
    }
  };

  return (
    <View style={styles.root /* class: 'flex-1 bg-slate-50' */}>
      {/* Header with back arrow and progress */}
      <View style={styles.headerContainer /* class: 'px-5 pb-4 pt-14' */}>
        <View
          style={
            styles.topRow /* class: 'mb-6 flex-row items-center justify-between' */
          }
        >
          <BackArrow onPress={handleBack} />
          <Text
            style={
              styles.questionCount /* class: 'text-sm font-medium text-slate-400' */
            }
          >
            {currentQuestion + 1} of {questions.length}
          </Text>
        </View>

        {/* Progress bar */}
        <View
          style={
            styles.progressBg /* class: 'h-1.5 overflow-hidden rounded-full bg-slate-200' */
          }
        >
          <View
            style={[
              styles.progressFill /* class: 'h-full rounded-full bg-emerald-500' */,
              { width: `${progress}%` },
            ]}
          />
        </View>
      </View>

      {/* Question section */}
      <View style={styles.questionSection /* class: 'px-6 pt-6' */}>
        <Text
          style={
            styles.questionLabel /* class: 'text-sm font-semibold uppercase tracking-wider text-emerald-600' */
          }
        >
          Question {currentQuestion + 1}
        </Text>
        <Text
          style={
            styles.questionText /* class: 'mt-3 text-2xl font-bold leading-tight text-slate-800' */
          }
        >
          {question.text}
        </Text>
      </View>

      {/* Answer options */}
      <View
        style={
          styles.answersContainer /* class: 'flex-1 justify-center px-5' */
        }
      >
        <View style={styles.answersGap /* class: 'gap-3' */}>
          {question.answers.map((answer) => {
            const isSelected = selectedAnswer === answer.value;
            return (
              <TouchableOpacity
                key={answer.value}
                style={[
                  styles.option /* class: 'rounded-2xl border-2 px-5 py-4' */,
                  isSelected
                    ? styles.optionSelected /* 'border-emerald-500 bg-emerald-50' */
                    : styles.optionUnselected /* 'border-slate-200 bg-white' */,
                ]}
                onPress={() => handleAnswer(answer.value as string)}
                activeOpacity={0.7}
              >
                <View
                  style={styles.optionRow /* class: 'flex-row items-center' */}
                >
                  <View
                    style={[
                      styles.radio /* class: 'mr-4 h-5 w-5 items-center justify-center rounded-full border-2' */,
                      isSelected
                        ? styles.radioSelected /* 'border-emerald-500 bg-emerald-500' */
                        : styles.radioUnselected /* 'border-slate-300' */,
                    ]}
                  >
                    {isSelected && (
                      <View
                        style={
                          styles.radioInnerSelected /* class: 'h-2 w-2 rounded-full bg-white' */
                        }
                      />
                    )}
                  </View>
                  <Text
                    style={[
                      styles.optionText /* class: 'text-base font-medium' */,
                      isSelected
                        ? styles.optionTextSelected /* 'text-emerald-700' */
                        : styles.optionTextUnselected /* 'text-slate-700' */,
                    ]}
                  >
                    {answer.label}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Next button */}
      <View style={styles.footer /* class: 'px-5 pb-10 pt-4' */}>
        <TouchableOpacity
          style={[
            styles.continueButton /* class: 'items-center justify-center rounded-2xl py-4' */,
            selectedAnswer
              ? styles.continueButtonSelected /* 'bg-emerald-500 active:bg-emerald-600' */
              : styles.continueButtonUnselected /* 'bg-slate-200' */,
          ]}
          onPress={handleNext}
          disabled={!selectedAnswer}
          activeOpacity={0.8}
        >
          <Text
            style={[
              styles.continueButtonText /* class: 'text-base font-semibold' */,
              selectedAnswer
                ? styles.continueButtonTextSelected /* 'text-white' */
                : styles.continueButtonTextUnselected /* 'text-slate-400' */,
            ]}
          >
            Continue
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f8fafc", // slate-50
  },
  loadingText: {
    color: "#64748b", // slate-500
  },
  root: {
    flex: 1,
    backgroundColor: "#f8fafc", // slate-50
  },
  headerContainer: {
    paddingHorizontal: 20, // px-5
    paddingBottom: 16, // pb-4
    paddingTop: 56, // pt-14
  },
  topRow: {
    marginBottom: 24, // mb-6
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  questionCount: {
    fontSize: 12, // text-sm
    fontWeight: "500",
    color: "#94a3b8", // slate-400
  },
  progressBg: {
    height: 6, // h-1.5
    borderRadius: 9999,
    overflow: "hidden",
    backgroundColor: "#e2e8f0", // slate-200
  },
  progressFill: {
    height: "100%",
    borderRadius: 9999,
    backgroundColor: "#10b981", // emerald-500
  },
  questionSection: {
    paddingHorizontal: 24, // px-6
    paddingTop: 24, // pt-6
  },
  questionLabel: {
    fontSize: 12, // text-sm
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 1.5, // tracking-wider
    color: "#059669", // emerald-600
  },
  questionText: {
    marginTop: 12, // mt-3
    fontSize: 24, // text-2xl
    fontWeight: "700",
    lineHeight: 32,
    color: "#0f172a", // slate-900-ish
  },
  answersContainer: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 20, // px-5
  },
  answersGap: {
    gap: 12, // gap-3
  },
  option: {
    borderRadius: 16, // rounded-2xl
    borderWidth: 2,
    paddingHorizontal: 20, // px-5
    paddingVertical: 16, // py-4
  },
  optionSelected: {
    borderColor: "#10b981", // emerald-500
    backgroundColor: "#ecfdf5", // emerald-50
  },
  optionUnselected: {
    borderColor: "#e2e8f0", // slate-200
    backgroundColor: "#ffffff",
  },
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  radio: {
    marginRight: 16, // mr-4
    height: 20, // h-5
    width: 20, // w-5
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 9999,
    borderWidth: 2,
  },
  radioSelected: {
    borderColor: "#10b981",
    backgroundColor: "#10b981",
  },
  radioUnselected: {
    borderColor: "#cbd5f5", // slate-300
  },
  radioInnerSelected: {
    height: 8, // h-2
    width: 8, // w-2
    borderRadius: 9999,
    backgroundColor: "#ffffff",
  },
  optionText: {
    fontSize: 16, // text-base
    fontWeight: "500",
  },
  optionTextSelected: {
    color: "#047857", // emerald-700
  },
  optionTextUnselected: {
    color: "#334155", // slate-700
  },
  footer: {
    paddingHorizontal: 20, // px-5
    paddingBottom: 40, // pb-10
    paddingTop: 16, // pt-4
  },
  continueButton: {
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16, // rounded-2xl
    paddingVertical: 16, // py-4
  },
  continueButtonSelected: {
    backgroundColor: "#10b981", // emerald-500
  },
  continueButtonUnselected: {
    backgroundColor: "#e2e8f0", // slate-200
  },
  continueButtonText: {
    fontSize: 16, // text-base
    fontWeight: "600",
  },
  continueButtonTextSelected: {
    color: "#ffffff",
  },
  continueButtonTextUnselected: {
    color: "#94a3b8", // slate-400
  },
});

export default Slide;
