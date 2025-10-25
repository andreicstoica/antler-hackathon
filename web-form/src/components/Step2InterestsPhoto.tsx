import { ProfileFormData } from "../types/profile";
import { useState } from "react";

interface Step2InterestsPhotoProps {
  formData: ProfileFormData;
  setFormData: React.Dispatch<React.SetStateAction<ProfileFormData>>;
}

export default function Step2InterestsPhoto({
  formData,
  setFormData,
}: Step2InterestsPhotoProps) {
  const [interestsInput, setInterestsInput] = useState(
    formData.interests.join(", ")
  );

  const handleInterestsChange = (value: string) => {
    setInterestsInput(value);
    const interests = value
      .split(",")
      .map((i) => i.trim())
      .filter((i) => i.length > 0);
    setFormData((prev) => ({ ...prev, interests }));
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData((prev) => ({
          ...prev,
          photoFile: file,
          photoPreview: reader.result as string,
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-6">Add interests & photo</h2>

      <div className="space-y-6">
        <div>
          <label
            htmlFor="interests"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Interests * (comma-separated)
          </label>
          <input
            type="text"
            id="interests"
            value={interestsInput}
            onChange={(e) => handleInterestsChange(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="hiking, photography, cooking"
            required
          />
          <p className="mt-1 text-sm text-gray-500">
            {formData.interests.length} interest
            {formData.interests.length !== 1 ? "s" : ""} added
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Photo * (required)
          </label>

          {formData.photoPreview ? (
            <div className="mt-2">
              <img
                src={formData.photoPreview}
                alt="Preview"
                className="w-64 h-64 object-cover rounded-lg border border-gray-300"
              />
            </div>
          ) : (
            <div className="mt-2 w-64 h-64 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center text-gray-500">
              No photo selected
            </div>
          )}

          <input
            type="file"
            accept="image/*"
            onChange={handlePhotoChange}
            className="mt-3 block w-full text-sm text-gray-500
              file:mr-4 file:py-2 file:px-4
              file:rounded-lg file:border-0
              file:text-sm file:font-semibold
              file:bg-blue-50 file:text-blue-700
              hover:file:bg-blue-100
              cursor-pointer"
            required
          />
        </div>
      </div>
    </div>
  );
}
