import { useState, useEffect } from "react";
import { ProfileFormData } from "./types/profile";
import { supabase } from "./lib/supabase";
import {
  saveFormState,
  loadFormState,
  clearFormState,
  saveProfileId,
  loadProfileId,
  deserializeFormData,
} from "./lib/storage";
import StepIndicator from "./components/StepIndicator";
import Step1BasicInfo from "./components/Step1BasicInfo";
import Step2InterestsPhoto from "./components/Step2InterestsPhoto";
import Step3Browse from "./components/Step3Browse";

function App() {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<ProfileFormData>({
    name: "",
    email: "",
    bio: "",
    interests: [],
    photoFile: null,
    photoPreview: null,
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [restoredFromStorage, setRestoredFromStorage] = useState(false);

  // Restore state from localStorage on mount
  useEffect(() => {
    const savedState = loadFormState();
    const savedProfileId = loadProfileId();

    if (savedProfileId) {
      // User has a completed profile, go to browse step
      setCurrentStep(3);
      setRestoredFromStorage(true);
    } else if (savedState) {
      // Restore form progress
      setCurrentStep(savedState.currentStep);
      const restoredData = deserializeFormData(savedState.formData);
      setFormData({
        ...restoredData,
        photoFile: null, // File objects can't be restored
      });
      setRestoredFromStorage(true);
    }
  }, []);

  // Save form state to localStorage whenever it changes
  useEffect(() => {
    // Don't save on initial load (restoredFromStorage prevents this)
    if (!restoredFromStorage) return;

    // Only save if we're not on the final step (browsing)
    if (currentStep < 3) {
      saveFormState(currentStep, formData);
    }
  }, [currentStep, formData, restoredFromStorage]);

  const validateStep1 = () => {
    return formData.name.trim() && formData.email.trim() && formData.bio.trim();
  };

  const validateStep2 = () => {
    return formData.interests.length > 0 && formData.photoFile !== null;
  };

  const handleNext = () => {
    if (currentStep === 1 && !validateStep1()) {
      alert("Please fill in all required fields");
      return;
    }
    if (currentStep === 2 && !validateStep2()) {
      alert("Please add interests and upload a photo");
      return;
    }
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    if (!validateStep1() || !validateStep2()) {
      alert("Please complete all steps");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      // Upload photo to Supabase storage
      if (!formData.photoFile) {
        throw new Error("No photo selected");
      }

      const fileExt = formData.photoFile.name.split(".").pop();
      const fileName = `${Date.now()}_${Math.random()
        .toString(36)
        .substring(7)}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("profile-photos")
        .upload(filePath, formData.photoFile);

      if (uploadError) throw uploadError;

      // Get public URL for the uploaded photo
      const {
        data: { publicUrl },
      } = supabase.storage.from("profile-photos").getPublicUrl(filePath);

      // Insert profile into database
      const { data: insertData, error: insertError } = await supabase
        .from("profiles")
        .insert({
          name: formData.name,
          email: formData.email,
          bio: formData.bio,
          interests: formData.interests,
          photo_url: publicUrl,
        })
        .select()
        .single();

      if (insertError) throw insertError;

      // Save profile ID and clear form data
      if (insertData?.id) {
        saveProfileId(insertData.id);
        clearFormState();
      }

      // Move to Step 3 to view profiles
      setCurrentStep(3);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit profile");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-center mb-8 text-gray-800">
          Profile Creator
        </h1>

        {currentStep < 3 && <StepIndicator currentStep={currentStep} />}

        <div className="bg-white rounded-lg shadow-lg p-8">
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
              {error}
            </div>
          )}

          {currentStep === 1 && (
            <Step1BasicInfo formData={formData} setFormData={setFormData} />
          )}
          {currentStep === 2 && (
            <Step2InterestsPhoto
              formData={formData}
              setFormData={setFormData}
            />
          )}
          {currentStep === 3 && <Step3Browse />}

          {currentStep < 3 && (
            <div className="flex justify-between mt-8">
              <button
                onClick={handleBack}
                disabled={currentStep === 1}
                className={`px-6 py-2 rounded-lg font-medium ${
                  currentStep === 1
                    ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                    : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                }`}
              >
                Back
              </button>
              <button
                onClick={currentStep === 2 ? handleSubmit : handleNext}
                disabled={submitting}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed"
              >
                {submitting
                  ? "Submitting..."
                  : currentStep === 2
                  ? "Submit Profile"
                  : "Next"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
