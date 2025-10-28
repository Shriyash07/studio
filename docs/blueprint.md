# **App Name**: EmotiCap

## Core Features:

- Image Upload and Storage: Allow users to upload images, which are then stored in Firebase Storage. Enable offline storage.
- User Authentication: Implement user authentication using Firebase Authentication (Google, Email, or Anonymous). Allow offline access where applicable.
- Caption Generation: Generate captions for uploaded images using a CNN + Transformer model deployed on Firebase Functions. Use a tool to decide when the system can generate an offline caption.
- Emotion Recognition: Incorporate emotion recognition to add emotional tone to generated captions using a trained model. Use a tool to decide when the system can recognize emotion offline.
- Caption and Metadata Storage: Store generated captions and metadata (timestamp, user ID, emotion tags) in Firebase Firestore. Implement offline storage and synchronization when online.
- Image and Caption Display: Display the uploaded image with its generated caption and emotion tag on the frontend. Support offline display of cached images and captions.
- Caption history: Allow the user to see captioning history of their previously uploaded images. Support offline viewing of cached history.

## Style Guidelines:

- Primary color: Soft sky blue (#87CEEB), suggesting calmness and clarity.
- Background color: Very light cyan (#E0FFFF) - near-white, evokes a clean, unobtrusive feel.
- Accent color: Warm orange (#FF7F50) to highlight key features and call-to-action buttons, providing a gentle contrast.
- Headline font: 'Belleza', sans-serif. This will pair with Alegreya for the body
- Body font: 'Alegreya', serif, which balances readability and modern elegance, making long captions easy to read.
- Use clean, minimalist icons to represent different emotions and functionalities.
- Maintain a clean and intuitive layout with clear sections for image upload, caption display, and history.
- Subtle animations for loading and transitions to enhance user experience without being distracting.