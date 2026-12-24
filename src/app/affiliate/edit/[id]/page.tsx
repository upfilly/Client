"use client";

import React, { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import "react-quill/dist/quill.snow.css";
import Layout from "../../../components/global/layout";
import ApiClient from "@/methods/api/apiClient";
import { toast } from "react-toastify";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import environment from "@/environment";
import {
  loadGooglePlacesScript,
  fetchAddressSuggestions,
  resolveAddressSuggestion,
} from "@/utils/addressAutocomplete";

const ReactQuill = dynamic(() => import("react-quill"), { ssr: false });

export default function EditAffiliatePage() {
  const { id } = useParams();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [groups, setGroups] = useState<any[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [locationSuggestions, setLocationSuggestions] = useState<any[]>([]);
  const [showLocationDropdown, setShowLocationDropdown] = useState(false);
  const locationTimerRef = useRef<any>(null);
  const [form, setForm] = useState<any>({
    id: "",
    userName: "",
    firstName: "",
    lastName: "",
    description: "",
    affiliate_group: "",
    tags: [] as string[],
    address: "",
    country: "",
    city: "",
    pincode: "",
    gender: "",
    dialCode: "+1",
    mobileNo: "",
    email: "",
    website: "",
    image: "",
  });

  useEffect(() => {
    loadGooglePlacesScript(environment?.map_api_key);
    ApiClient.get("affiliate-groups", { page: 1, count: 100 }).then((res) => {
      if (res?.success) {
        setGroups(res?.data?.data || res?.data || []);
      }
    });
  }, []);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    ApiClient.get("user/detail", { id }).then((res) => {
      setLoading(false);
      if (res?.success && res?.data) {
        const d = res.data;
        setForm({
          id: d.id || d._id || id,
          userName: d.userName || d.sub_domain || "",
          firstName: d.firstName || "",
          lastName: d.lastName || "",
          description: d.description || "",
          affiliate_group: d.affiliate_group || "",
          tags: Array.isArray(d.tags) ? d.tags : [],
          address: d.address || "",
          country: d.country || "",
          city: d.city || "",
          pincode: d.pincode || "",
          gender: d.gender || "",
          dialCode: d.dialCode || "+1",
          mobileNo: d.mobileNo || "",
          email: d.email || "",
          website: d.website || "",
          image: d.image || "",
        });
      }
    });
  }, [id]);

  const handleAddTag = () => {
    const trimmed = tagInput.trim();
    if (!trimmed) return;
    if (!form.tags.includes(trimmed)) {
      setForm({ ...form, tags: [...form.tags, trimmed] });
    }
    setTagInput("");
  };

  const handleRemoveTag = (tag: string) => {
    setForm({ ...form, tags: form.tags.filter((t: string) => t !== tag) });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (ext !== "jpg" && ext !== "jpeg" && ext !== "png") {
      toast.error("Only JPG, JPEG, and PNG formats are supported.");
      return;
    }
    ApiClient.postFormData("upload/image?modelName=users", {
      file,
      modelName: "users",
    }).then((res) => {
      if (res?.success && res?.data?.fullpath) {
        const imgPath = res.data.fullpath.startsWith("images/")
          ? res.data.fullpath
          : `images/users/${res.data.fullpath}`;
        setForm((prev: any) => ({ ...prev, image: imgPath }));
      }
    }
    );
  };

  const handleLocationChange = (value: string) => {
    setForm((prev: any) => ({ ...prev, address: value }));
    if (locationTimerRef.current) clearTimeout(locationTimerRef.current);
    if (!value || value.trim().length < 2) {
      setLocationSuggestions([]);
      setShowLocationDropdown(false);
      return;
    }
    locationTimerRef.current = setTimeout(async () => {
      try {
        const results = await fetchAddressSuggestions(value);
        setLocationSuggestions(Array.isArray(results) ? results : []);
        setShowLocationDropdown(true);
      } catch {
        setLocationSuggestions([]);
      }
    }, 350);
  };

  const handleSelectLocation = async (item: any) => {
    setShowLocationDropdown(false);
    setLocationSuggestions([]);
    try {
      const resolved = await resolveAddressSuggestion(item);
      setForm((prev: any) => ({
        ...prev,
        address: resolved?.address || prev.address,
        country: resolved?.country || prev.country,
        city: resolved?.city || prev.city,
        pincode: resolved?.pincode || prev.pincode,
      }));
    } catch {
      // ignore
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const plainDescription = String(form.description || "")
      .replace(/<[^>]*>/g, "")
      .trim();
    if (!plainDescription) {
      toast.error("Description is required");
      return;
    }
    setSaving(true);
    ApiClient.put("edit/profile", {
      id: form.id,
      firstName: form.firstName,
      lastName: form.lastName,
      description: form.description,
      affiliate_group: form.affiliate_group,
      tags: form.tags,
      address: form.address,
      country: form.country,
      city: form.city,
      pincode: form.pincode,
      gender: form.gender,
      dialCode: form.dialCode,
      mobileNo: form.mobileNo,
      website: form.website,
      image: form.image,
    }).then((res) => {
      setSaving(false);
      if (res?.success) {
        toast.success("Affiliate updated successfully");
        router.push("/affiliate");
      }
    });
  };

  return (
    <Layout name="Edit Affiliate">
      <div className="p-3">
        <div className="d-flex align-items-center gap-2 mb-3">
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => router.push("/affiliate")}
          >
            <i className="fa fa-arrow-left"></i>
          </button>
          <h5 className="mb-0 fw-semibold">Edit Affiliate</h5>
        </div>

        <div className="card p-4 border-primary">
          {loading ? (
            <div className="text-center py-5">
              <img src="/assets/img/loader.gif" className="pageLoader" alt="" />
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label fw-semibold">
                    Username<span className="text-danger">*</span>
                  </label>
                  <input
                    type="text"
                    className="form-control bg-light"
                    value={form.userName}
                    disabled
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label fw-semibold">
                    First Name<span className="text-danger">*</span>
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.firstName}
                    onChange={(e) =>
                      setForm({ ...form, firstName: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label fw-semibold">
                    Last Name<span className="text-danger">*</span>
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.lastName}
                    onChange={(e) =>
                      setForm({ ...form, lastName: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="col-12">
                  <label className="form-label fw-semibold">
                    Description<span className="text-danger">*</span>
                  </label>
                  <ReactQuill
                    theme="snow"
                    value={form.description || ""}
                    onChange={(val: string) =>
                      setForm((prev: any) => ({ ...prev, description: val }))
                    }
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label fw-semibold">
                    Affiliate Group
                  </label>
                  <select
                    className="form-select"
                    value={form.affiliate_group}
                    onChange={(e) =>
                      setForm({ ...form, affiliate_group: e.target.value })
                    }
                  >
                    <option value="">Select Group</option>
                    {groups.map((g: any) => (
                      <option key={g.id || g._id} value={g.id || g._id}>
                        {g.group_name || g.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-md-6">
                  <label className="form-label fw-semibold">Tags</label>
                  <div className="input-group">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Enter..."
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                    />
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={handleAddTag}
                    >
                      +
                    </button>
                  </div>
                  {form.tags.length > 0 && (
                    <div className="d-flex flex-wrap gap-1 mt-2">
                      {form.tags.map((tag: string) => (
                        <span
                          key={tag}
                          className="badge bg-primary d-flex align-items-center gap-1"
                        >
                          {tag}
                          <i
                            className="fa fa-times"
                            style={{ cursor: "pointer" }}
                            onClick={() => handleRemoveTag(tag)}
                          ></i>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="col-md-6 position-relative">
                  <label className="form-label fw-semibold">Location</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.address}
                    onChange={(e) => handleLocationChange(e.target.value)}
                    onFocus={() => {
                      if (locationSuggestions.length > 0)
                        setShowLocationDropdown(true);
                    }}
                    placeholder="Search location..."
                  />
                  {showLocationDropdown && locationSuggestions.length > 0 && (
                    <ul
                      className="list-group position-absolute w-100 shadow-sm"
                      style={{
                        zIndex: 1050,
                        maxHeight: "220px",
                        overflowY: "auto",
                      }}
                    >
                      {locationSuggestions.map((item: any, idx: number) => (
                        <li
                          key={item.place_id || item.description || idx}
                          className="list-group-item list-group-item-action"
                          style={{ cursor: "pointer", fontSize: "13px" }}
                          onClick={() => handleSelectLocation(item)}
                        >
                          <i className="fa fa-map-marker me-2 text-primary"></i>
                          {item.description || item.display_name || item.label}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="col-md-6">
                  <label className="form-label fw-semibold">Country</label>
                  <input
                    type="text"
                    className="form-control bg-light"
                    value={form.country}
                    onChange={(e) =>
                      setForm({ ...form, country: e.target.value })
                    }
                  />
                </div>

                <div className="col-md-3">
                  <label className="form-label fw-semibold">City</label>
                  <input
                    type="text"
                    className="form-control bg-light"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                  />
                </div>

                <div className="col-md-3">
                  <label className="form-label fw-semibold">Postal Code</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.pincode}
                    onChange={(e) =>
                      setForm({ ...form, pincode: e.target.value })
                    }
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label fw-semibold">
                    Gender<span className="text-danger">*</span>
                  </label>
                  <select
                    className="form-select"
                    value={form.gender}
                    onChange={(e) =>
                      setForm({ ...form, gender: e.target.value })
                    }
                    required
                  >
                    <option value="">Select Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div className="col-md-6">
                  <label className="form-label fw-semibold">
                    Mobile No<span className="text-danger">*</span>
                  </label>
                  <PhoneInput
                    country={"us"}
                    enableSearch={true}
                    value={`${form.dialCode}${form.mobileNo}`.replace("+", "")}
                    onChange={(phone, data: any) => {
                      const dial = data?.dialCode ? `+${data.dialCode}` : "+1";
                      const num = phone.slice(data?.dialCode?.length || 0);
                      setForm({ ...form, dialCode: dial, mobileNo: num });
                    }}
                    inputStyle={{ width: "100%" }}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label fw-semibold">
                    Email<span className="text-danger">*</span>
                  </label>
                  <input
                    type="email"
                    className="form-control bg-light"
                    value={form.email}
                    disabled
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label fw-semibold">Website</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.website}
                    onChange={(e) =>
                      setForm({ ...form, website: e.target.value })
                    }
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label fw-semibold d-block">
                    Image
                  </label>
                  <label className="btn btn-primary btn-sm">
                    Upload Image
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png"
                      hidden
                      onChange={handleImageUpload}
                    />
                  </label>
                  {form.image && (
                    <div className="mt-2">
                      <img
                        src={`${environment.api}/${form.image}`}
                        alt="Affiliate"
                        style={{
                          width: "60px",
                          height: "60px",
                          objectFit: "cover",
                          borderRadius: "6px",
                        }}
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="d-flex justify-content-end gap-2 mt-4">
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => router.push("/affiliate")}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </Layout>
  );
}
