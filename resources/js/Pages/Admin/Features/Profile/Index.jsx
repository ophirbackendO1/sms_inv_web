
import { useRef, useState } from "react";
import { BiCamera, BiLock, BiUser, BiUserCheck, BiUserCircle } from "react-icons/bi";
import { LuEye, LuEyeOff } from "react-icons/lu";
import AdminLayout from "../../Layouts/AdminLayout";

export default function Index() {
  const initialProfile = {
    name: "Aung Myint Myat",
    email: "admin@example.com",
  };

  const [profile, setProfile] = useState(initialProfile);

  const [passwords, setPasswords] = useState({
    current: "",
    new: "",
    confirm: "",
  });

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const [avatar, setAvatar] = useState(null);
  const fileRef = useRef(null);

  const updateProfile = (e) => {
    e.preventDefault();
    console.log("Profile:", profile);
  };

  const resetProfile = () => {
    setProfile(initialProfile);
  };

  const updatePassword = (e) => {
    e.preventDefault();

    if (passwords.new !== passwords.confirm) {
      alert("New password and confirmation do not match.");
      return;
    }

    console.log("Password:", passwords);
  };

  const resetPassword = () => {
    setPasswords({
      current: "",
      new: "",
      confirm: "",
    });
  };

  const togglePassword = (field) => {
    setShowPasswords((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  return (
    <div className="w-full">
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white p-8">
        <div className="space-y-10">
          {/* Personal Information */}
          <section>
            <div className="mb-7 flex items-center gap-3">
              <div className="flex size-9 items-center justify-center rounded-lg bg-gray-100 text-gray-600">
                <BiUser size={18} />
              </div>

              <div>
                <h2 className="text-base font-semibold text-gray-900">
                  Personal Information
                </h2>
                <p className="text-xs text-gray-500">
                  Manage your personal account information.
                </p>
              </div>
            </div>

            <form onSubmit={updateProfile} className="space-y-5">
              <div className="grid gap-2 sm:grid-cols-[150px_1fr] sm:items-center">
                <label
                  htmlFor="name"
                  className="text-sm font-medium text-gray-700"
                >
                  Name
                </label>

                <input
                  id="name"
                  type="text"
                  value={profile.name}
                  onChange={(e) =>
                    setProfile((prev) => ({
                      ...prev,
                      name: e.target.value,
                    }))
                  }
                  placeholder="Enter your name"
                  className="h-11 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
                />
              </div>

              <div className="grid gap-2 sm:grid-cols-[150px_1fr] sm:items-center">
                <label
                  htmlFor="email"
                  className="text-sm font-medium text-gray-700"
                >
                  Email
                </label>

                <input
                  id="email"
                  type="email"
                  value={profile.email}
                  onChange={(e) =>
                    setProfile((prev) => ({
                      ...prev,
                      email: e.target.value,
                    }))
                  }
                  placeholder="Enter your email"
                  className="h-11 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
                />
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={resetProfile}
                  className="h-10 rounded-lg border border-gray-200 px-5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="h-10 rounded-lg bg-[#16415f] px-5 text-sm font-medium text-white transition hover:bg-[#10344e]"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </section>

          {/* Divider */}
          <div className="border-t border-gray-200" />

          {/* Privacy & Credentials */}
          <section>
            <div className="mb-7 flex items-center gap-3">
              <div className="flex size-9 items-center justify-center rounded-lg bg-gray-100 text-gray-600">
                <BiLock size={18} />
              </div>

              <div>
                <h2 className="text-base font-semibold text-gray-900">
                  Privacy & Credentials
                </h2>
                <p className="text-xs text-gray-500">
                  Manage your password and account security.
                </p>
              </div>
            </div>

            <form onSubmit={updatePassword} className="space-y-5">
              {[
                {
                  id: "current",
                  label: "Current Password",
                  placeholder: "Enter current password",
                },
                {
                  id: "new",
                  label: "New Password",
                  placeholder: "Enter new password",
                },
                {
                  id: "confirm",
                  label: "Confirm Password",
                  placeholder: "Confirm new password",
                },
              ].map((field) => (
                <div
                  key={field.id}
                  className="grid gap-2 sm:grid-cols-[150px_1fr] sm:items-center"
                >
                  <label
                    htmlFor={field.id}
                    className="text-sm font-medium text-gray-700"
                  >
                    {field.label}
                  </label>

                  <div className="relative">
                    <input
                      id={field.id}
                      type={
                        showPasswords[field.id] ? "text" : "password"
                      }
                      value={passwords[field.id]}
                      onChange={(e) =>
                        setPasswords((prev) => ({
                          ...prev,
                          [field.id]: e.target.value,
                        }))
                      }
                      placeholder={field.placeholder}
                      className="h-11 w-full rounded-lg border border-gray-200 bg-white px-3 pr-11 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
                    />

                    <button
                      type="button"
                      onClick={() => togglePassword(field.id)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-gray-700"
                      aria-label="Toggle password visibility"
                    >
                      {showPasswords[field.id] ? (
                        <LuEyeOff size={17} />
                      ) : (
                        <LuEye size={17} />
                      )}
                    </button>
                  </div>
                </div>
              ))}

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={resetPassword}
                  className="h-10 rounded-lg border border-gray-200 px-5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="h-10 rounded-lg bg-[#16415f] px-5 text-sm font-medium text-white transition hover:bg-[#10344e]"
                >
                  Change Password
                </button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}

Index.layout = (page) => <AdminLayout>{page}</AdminLayout>