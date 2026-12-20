import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { Button } from "../../components/Button";
import { TextInput } from "../../components/TextInput";

import { useAuth } from "../../features/auth";
import {
  getCoworkingSpaceById,
  createCoworkingSpace,
  updateCoworkingSpace,
} from "../../features/coworkingspaces";

function CoworkingSpaceFormPage() {
  const navigate = useNavigate();
  const { spaceId } = useParams();
  const isEditMode = Boolean(spaceId);

  const { user, isLoading: isAuthLoading } = useAuth();
  const isAdmin = user?.role === "admin";

  const [formData, setFormData] = useState({
    name: "",
    address: "",
    telephoneNumber: "",
    openTime: "08:00",
    closeTime: "20:00",
    maximumCapacity: "",
  });

  const [isLoadingData, setIsLoadingData] = useState(isEditMode);
  const [loadError, setLoadError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isEditMode) return;

    let isMounted = true;

    async function fetchSpace() {
      try {
        setIsLoadingData(true);
        setLoadError("");
        const space = await getCoworkingSpaceById(spaceId);
        if (!isMounted) return;

        if (!space) {
          setLoadError("Co-working space not found.");
          return;
        }

        setFormData({
          name: space.name || "",
          address: space.address || "",
          telephoneNumber: space.telephoneNumber || "",
          openTime: space.openTime || "08:00",
          closeTime: space.closeTime || "20:00",
          maximumCapacity:
            space.maximumCapacity !== undefined
              ? String(space.maximumCapacity)
              : "",
        });
      } catch (err) {
        if (isMounted) {
          setLoadError(
            err?.response?.data?.message ||
              "Failed to load co-working space details."
          );
        }
      } finally {
        if (isMounted) setIsLoadingData(false);
      }
    }

    fetchSpace();
    return () => {
      isMounted = false;
    };
  }, [spaceId, isEditMode]);

  const handleChange = (field) => (value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    const trimmedName = formData.name.trim();
    const trimmedAddress = formData.address.trim();
    const trimmedTel = formData.telephoneNumber.trim();
    const openTime = formData.openTime.trim();
    const closeTime = formData.closeTime.trim();
    const capacity = Number(formData.maximumCapacity);

    if (!trimmedName || !trimmedAddress || !trimmedTel) {
      return "Please fill in Space Name, Address, and Telephone Number.";
    }

    const digitsOnly = trimmedTel.replace(/\D/g, "");
    if (
      !/^[+\d\s-]+$/.test(trimmedTel) ||
      digitsOnly.length < 9 ||
      digitsOnly.length > 15
    ) {
      return "Please enter a valid telephone number (9–15 digits).";
    }

    if (!openTime || !closeTime) {
      return "Please specify both Open Time and Close Time.";
    }

    if (openTime >= closeTime) {
      return "Close Time must be later than Open Time.";
    }

    if (!Number.isInteger(capacity) || capacity < 1) {
      return "Maximum Capacity must be a whole number of at least 1.";
    }

    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    const payload = {
      name: formData.name.trim(),
      address: formData.address.trim(),
      telephoneNumber: formData.telephoneNumber.trim(),
      openTime: formData.openTime.trim(),
      closeTime: formData.closeTime.trim(),
      maximumCapacity: Number(formData.maximumCapacity),
    };

    try {
      setIsSubmitting(true);
      if (isEditMode) {
        const updated = await updateCoworkingSpace(spaceId, payload);
        navigate(`/coworking-spaces/${updated?._id || updated?.id || spaceId}`);
      } else {
        const created = await createCoworkingSpace(payload);
        const createdId = created._id || created.id;
        navigate(`/coworking-spaces/${createdId}`);
      }
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          `Failed to ${isEditMode ? "update" : "create"} co-working space.`
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isAuthLoading || isLoadingData) {
    return (
      <div className="w-full px-6 py-8 flex justify-center">
        <p className="text-body text-black/70">Loading...</p>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="w-full px-6 py-8 flex flex-col items-center gap-4">
        <p className="text-body text-red">
          You do not have permission to access this page.
        </p>
        <Button
          fullRound
          hideShadow
          onClick={() => navigate("/coworking-spaces")}
        >
          Back to Spaces
        </Button>
      </div>
    );
  }

  if (isEditMode && loadError) {
    return (
      <div className="w-full px-6 py-8 flex flex-col items-center gap-4">
        <p className="text-body text-red">{loadError}</p>
        <Button
          fullRound
          hideShadow
          onClick={() => navigate("/coworking-spaces")}
        >
          Back to Spaces
        </Button>
      </div>
    );
  }

  return (
    <div className="w-full px-6 py-8 flex flex-col items-center">
      <section className="w-full max-w-2xl bg-white rounded-card border border-dark-pink p-6 sm:p-8 flex flex-col gap-6">
        <div className="border-b border-dark-gray pb-4">
          <h1 className="text-h2 font-bold text-dark-pink">
            {isEditMode ? "Edit Co-working Space" : "Create Co-working Space"}
          </h1>
          <p className="text-small text-black/70 mt-1">
            {isEditMode
              ? "Update the details, operating hours, or capacity for this location."
              : "Add a new co-working space location to Peony Room."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Name */}
          <div className="flex flex-col gap-1.5">
            <label className="text-small font-semibold px-2">Space Name</label>
            <TextInput
              required
              value={formData.name}
              onChange={handleChange("name")}
              placeholder="e.g., Peony Garden Studio"
              className="w-full"
            />
          </div>

          {/* Address */}
          <div className="flex flex-col gap-1.5">
            <label className="text-small font-semibold px-2">Address</label>
            <TextInput
              required
              value={formData.address}
              onChange={handleChange("address")}
              placeholder="e.g., 123 Sukhumvit Rd, Bangkok"
              className="w-full"
            />
          </div>

          {/* Telephone Number */}
          <div className="flex flex-col gap-1.5">
            <label className="text-small font-semibold px-2">
              Telephone Number
            </label>
            <TextInput
              required
              type="tel"
              value={formData.telephoneNumber}
              onChange={handleChange("telephoneNumber")}
              placeholder="e.g., 02-123-4567"
              className="w-full"
            />
          </div>

          {/* Open & Close Time */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-small font-semibold px-2">Open Time</label>
              <TextInput
                required
                type="time"
                value={formData.openTime}
                onChange={handleChange("openTime")}
                className="w-full"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-small font-semibold px-2">
                Close Time
              </label>
              <TextInput
                required
                type="time"
                value={formData.closeTime}
                onChange={handleChange("closeTime")}
                className="w-full"
              />
            </div>
          </div>

          {/* Maximum Capacity */}
          <div className="flex flex-col gap-1.5">
            <label className="text-small font-semibold px-2">
              Maximum Capacity
            </label>
            <TextInput
              required
              type="number"
              min="1"
              step="1"
              value={formData.maximumCapacity}
              onChange={handleChange("maximumCapacity")}
              placeholder="e.g., 30"
              className="w-full"
            />
          </div>

          {error && <p className="text-small text-red px-2">{error}</p>}

          {/* Actions */}
          <div className="flex flex-wrap justify-end gap-3 pt-4 border-t border-dark-gray">
            <Button
              type="button"
              fullRound
              hideShadow
              color="white"
              onClick={() =>
                navigate(
                  isEditMode
                    ? `/coworking-spaces/${spaceId}`
                    : "/coworking-spaces"
                )
              }
            >
              Cancel
            </Button>
            <Button type="submit" fullRound hideShadow disabled={isSubmitting}>
              {isSubmitting
                ? isEditMode
                  ? "Saving..."
                  : "Creating..."
                : isEditMode
                  ? "Save Changes"
                  : "Create Space"}
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default CoworkingSpaceFormPage;
