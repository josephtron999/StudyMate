interface AnswerOption {
    label: string; 
    value: string | number;
}

interface Question {
    id: number;
    text: string;
    answers: AnswerOption[];
}

export const questions: Question[] = [
    {
        id: 1,
        text: "What is your gender?",
        answers: [
            {label: "Male", value: "Male"},
            {label: "Female", value: "Female"},
            {label: "Other", value: "Other"}
        ]
    },
    {
        id: 2,
        text: "What level of education are you in?",
        answers: [
            {label: "Elementary", value: "Elementary"},
            {label: "Junior High", value: "Junior High"},
            {label: "High School", value: "High School"},
            {label: "Postsecondary", value: "Postsecondary"},
            {label: "Not Listed Here", value: "0"}
        ]
    },
    {
        id: 3,
        text: "What is your favorite subject?",
        answers: [
            {label: "Math", value: "Math"},
            {label: "Science", value: "Science"},
            {label: "Languages", value: "Languages"},
            {label: "History", value: "History"},
            {label: "Other", value: "0"}
        ]
    },
    {
        id: 4,
        text: "Have you tried other homework helping apps before?",
        answers: [
            {label: "Yes", value: "Yes"},
            {label: "No", value: "No"}
        ]
    },
    {
        id: 5,
        text: "How did you hear about StudyMate?",
        answers: [
            {label: "Friends/Family", value: "Friends/Family"},
            {label: "Social Media", value: "Social Media"},
            {label: "Advertisements", value: "Advertisements"},
            {label: "Other", value: "Other"}
        ]
    },
    {
        id: 6,
        text: "What are you looking forward to most in StudyMate?",
        answers: [
            {label: "Personalized Tutor", value: "Friends/Family"},
            {label: "Better Grades", value: "Social Media"},
            {label: "Instant Homework Answers", value: "Advertisements"},
            {label: "Solution Explanations", value: "Other"}
        ]
    }
]