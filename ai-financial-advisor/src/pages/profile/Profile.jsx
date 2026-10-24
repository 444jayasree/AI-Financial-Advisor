import { useEffect, useState } from "react";
import "./profile.css";

function Profile() {
  const [profile, setProfile] = useState({
    id: null,
    fullName: "",
    email: "",
    phone: "",
    occupation: "",
  });

  const [isEditing, setIsEditing] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);

  // Load profile from backend
  useEffect(() => {
    fetch("http://localhost:8080/api/profile")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to load profile");
        }

        return response.json();
      })
      .then((data) => {
        // Backend returns an array, so take the first profile
        if (data.length > 0) {
          setProfile(data[0]);
        }

        setLoading(false);
      })
      .catch((error) => {
        console.error("Profile loading error:", error);
        setLoading(false);
      });
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setProfile({
      ...profile,
      [name]: value,
    });
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleSave = async (event) => {
    event.preventDefault();

    const newErrors = {};

    if (!profile.fullName.trim()) {
      newErrors.fullName = "Full name is required.";
    }

    if (!profile.email.trim()) {
      newErrors.email = "Email address is required.";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)
    ) {
      newErrors.email = "Please enter a valid email address.";
    }

    if (!profile.phone.trim()) {
      newErrors.phone = "Phone number is required.";
    } else if (!/^[0-9]{10}$/.test(profile.phone)) {
      newErrors.phone = "Phone number must contain 10 digits.";
    }

    if (!profile.occupation.trim()) {
      newErrors.occupation = "Occupation is required.";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:8080/api/profile/${profile.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(profile),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update profile");
      }

      const updatedProfile = await response.json();

      setProfile(updatedProfile);
      setIsEditing(false);

      alert("Profile changes saved successfully!");
    } catch (error) {
      console.error("Profile update error:", error);
      alert("Failed to save profile.");
    }
  };

  if (loading) {
    return <h2>Loading profile...</h2>;
  }

  return (
    <div className="profile-page">

      <div className="profile-header">
        <div>
          <h1>My Profile</h1>

          <p>
            Manage your personal information and account settings.
          </p>
        </div>
      </div>

      <div className="profile-card">

        <div className="profile-avatar">
          {profile.fullName
            ? profile.fullName
                .split(" ")
                .map((name) => name[0])
                .join("")
                .substring(0, 2)
                .toUpperCase()
            : "JS"}
        </div>

        <div className="profile-info">
          <h2>profile.fullName || "Your Name"</h2>
          <p>Personal Account</p>
        </div>

      </div>

      <div className="profile-section">

        <div className="profile-section-header">

          <div>
            <h2>Personal Information</h2>

            <p>
              Update your personal details.
            </p>
          </div>

          <button
            type="button"
            className="edit-profile-btn"
            onClick={handleEdit}
          >
            ✏️ Edit Profile
          </button>

        </div>

        <form
          className="profile-form"
          onSubmit={handleSave}
        >

          <div className="form-group">

            <label>Full Name</label>

            <input
              type="text"
              name="fullName"
              value={profile.fullName}
              onChange={handleChange}
              placeholder="Enter your full name"
              disabled={!isEditing}
            />

            {errors.fullName && (
              <span className="form-error">
                {errors.fullName}
              </span>
            )}

          </div>

          <div className="form-group">

            <label>Email Address</label>

            <input
              type="email"
              name="email"
              value={profile.email}
              onChange={handleChange}
              placeholder="Enter your email"
              disabled={!isEditing}
            />

            {errors.email && (
              <span className="form-error">
                {errors.email}
              </span>
            )}

          </div>

          <div className="form-group">

            <label>Phone Number</label>

            <input
              type="tel"
              name="phone"
              value={profile.phone}
              onChange={handleChange}
              placeholder="Enter your phone number"
              disabled={!isEditing}
            />

            {errors.phone && (
              <span className="form-error">
                {errors.phone}
              </span>
            )}

          </div>

          <div className="form-group">

            <label>Occupation</label>

            <input
              type="text"
              name="occupation"
              value={profile.occupation}
              onChange={handleChange}
              placeholder="Enter your occupation"
              disabled={!isEditing}
            />

            {errors.occupation && (
              <span className="form-error">
                {errors.occupation}
              </span>
            )}

          </div>

          {isEditing && (
            <button
              type="submit"
              className="save-profile-btn"
            >
              💾 Save Changes
            </button>
          )}

        </form>

      </div>

    </div>
  );
}

export default Profile;