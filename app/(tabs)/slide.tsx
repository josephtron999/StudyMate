import { router } from "expo-router";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { BackArrow } from "../components/BackArrow";
import { useAsyncStorage } from "../lib/AsyncStorage";
import { questions } from "../lib/data/questions";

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
    // class: 'flex-1 items-center justify-center bg-slate-50'
  },
  loadingText: {
    // class: 'text-slate-500'
  },
  root: {
    // class: 'flex-1 bg-slate-50'
  },
  headerContainer: {
    // class: 'px-5 pb-4 pt-14'
  },
  topRow: {
    // class: 'mb-6 flex-row items-center justify-between'
  },
  questionCount: {
    // class: 'text-sm font-medium text-slate-400'
  },
  progressBg: {
    // class: 'h-1.5 overflow-hidden rounded-full bg-slate-200'
  },
  progressFill: {
    // class: 'h-full rounded-full bg-emerald-500'
  },
  questionSection: {
    // class: 'px-6 pt-6'
  },
  questionLabel: {
    // class: 'text-sm font-semibold uppercase tracking-wider text-emerald-600'
  },
  questionText: {
    // class: 'mt-3 text-2xl font-bold leading-tight text-slate-800'
  },
  answersContainer: {
    // class: 'flex-1 justify-center px-5'
  },
  answersGap: {
    // class: 'gap-3'
  },
  option: {
    // class: 'rounded-2xl border-2 px-5 py-4'
  },
  optionSelected: {
    // class: 'border-emerald-500 bg-emerald-50'
  },
  optionUnselected: {
    // class: 'border-slate-200 bg-white'
  },
  optionRow: {
    // class: 'flex-row items-center'
  },
  radio: {
    // class: 'mr-4 h-5 w-5 items-center justify-center rounded-full border-2'
  },
  radioSelected: {
    // class: 'border-emerald-500 bg-emerald-500'
  },
  radioUnselected: {
    // class: 'border-slate-300'
  },
  radioInnerSelected: {
    // class: 'h-2 w-2 rounded-full bg-white'
  },
  optionText: {
    // class: 'text-base font-medium'
  },
  optionTextSelected: {
    // class: 'text-emerald-700'
  },
  optionTextUnselected: {
    // class: 'text-slate-700'
  },
  footer: {
    // class: 'px-5 pb-10 pt-4'
  },
  continueButton: {
    // class: 'items-center justify-center rounded-2xl py-4'
  },
  continueButtonSelected: {
    // class: 'bg-emerald-500 active:bg-emerald-600'
  },
  continueButtonUnselected: {
    // class: 'bg-slate-200'
  },
  continueButtonText: {
    // class: 'text-base font-semibold'
  },
  continueButtonTextSelected: {
    // class: 'text-white'
  },
  continueButtonTextUnselected: {
    // class: 'text-slate-400'
  },
});

export default Slide;
