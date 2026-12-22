import React, { useState, useEffect, useRef } from "react";
import ApiClient from "@/methods/api/apiClient";
import loader from "@/methods/loader";
import "./style.scss";
import { userType } from "@/models/type.model";
import Html from "./Html";
import formModel from "@/models/form.model";
import crendentialModel from "@/models/credential.model";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import environment from "@/environment";
import {
  loadGooglePlacesScript,
  fetchAddressSuggestions,
  resolveAddressSuggestion,
} from "@/utils/addressAutocomplete";
import methodModel from "@/methods/methods";

const EditProfile = () => {
  const history = useRouter();
  const user = crendentialModel.getUser();
  const [data, setData] = useState("");

  // Separate states for image and logo
  const [imageLoader, setImageLoader] = useState(false);
  const [logoLoader, setLogoLoader] = useState(false);

  const [form, setForm] = useState({
    id: "",
    fullName: "",
    firstName: "",
    lastName: "",
    gender: "",
    email: "",
    mobileNo: "",
    address: "",
    image: [], // Profile image
    logo1: [], // Logo image
    currencies: [],
    role: "",
    instagram_username: "",
    instagram_profile_link: "",
    youtube_username: "",
    youtube_profile_link: "",
    twitter_username: "",
    twitter_profile_link: "",
    linkedin_username: "",
    linkedin_profile_link: "",
    website: "",
    description: "",
    affiliateSignupText: "",
    tags: [],
    dialCode: "+1",
    pincode: "",
    social_media_platforms: [],
    category_name: "",
    category_id: "",
    country: "",
    city: "",
    pincode: "",
    accountholder_name: "",
    routing_number: "",
    account_number: "",
    ssn_number: "",
    company_name: "",
    affiliate_type: "",
    cat_type: "",
    defaultCurrency: "",
    payout_amount: "", // Added payout_amount field
    sub_domain: "",
    paymentMethodType: "",
  });

  const [submitted, setSubmitted] = useState(false);
  const [category, setCategory] = useState([]);
  const [changeSubCategory, setChangeSubCategory] = useState("");
  const [address, setAddress] = useState(form?.address);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [addressSuggestions, setAddressSuggestions] = useState([]);
  const [isSearchingAddress, setIsSearchingAddress] = useState(false);
  const [showAddressDropdown, setShowAddressDropdown] = useState(false);
  const addressTimerRef = useRef(null);
  const [selectedItems1, setSelectedItems1] = useState(
    form?.social_media_platforms
  );
  const [websites, setWebsites] = useState([""]);
  const [selectedItems, setSelectedItems] = useState({
    categories: [],
    subCategories: [],
    subSubCategories: [],
  });
  const [dob, setDOB] = useState(null);
  const [platforms, setPlatforms] = useState([]);
  const [formData, setFormData] = useState({
    accountholder_name: "",
    routing_number: "",
    account_number: "",
    ssn_number: "",
    company_name: "",
  });
  const [formatedDob, setFormatedDob] = useState();
  const formValidation = [
    { key: "firstName", required: true },
    { key: "mobileNo", minLength: 10 },
    { key: "gender", required: true },
    { key: "dialCode", minLength: 1 },
  ];
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedSubcategory, setSelectedSubcategory] = useState("");
  const [selectedSubSubcategory, setSelectedSubSubcategory] = useState("");

  const handleCategoryChange = (e) => {
    setSelectedCategory(e.target.value);
    setSelectedSubcategory("");
    setSelectedSubSubcategory("");
  };

  const handleSubcategoryChange = (e) => {
    setSelectedSubcategory(e.target.value);
    setSelectedSubSubcategory("");
  };

  const handleSubsubcategoryChange = (e) => {
    setSelectedSubSubcategory(e.target.value);
  };

  useEffect(() => {
    if (!form?.dialCode) {
      const digits = String(form?.mobileNo || "").replace(/\D/g, "");
      if (digits.length > 10 && digits.startsWith("91")) {
        setForm((prevForm) => ({
          ...prevForm,
          dialCode: "+91",
          mobileNo: digits.slice(2),
        }));
      } else {
        setForm((prevForm) => ({ ...prevForm, dialCode: "+1" }));
      }
    }
  }, [form?.dialCode]);

  useEffect(() => {
    setAddress(form?.address);
  }, [form?.address]);

  const handleDateChange = (date) => {
    if (date instanceof Date && !isNaN(date)) {
      const day = date.getDate();
      const month = date.getMonth() + 1;
      const year = date.getFullYear();
      const formattedDOB = { day, month, year };

      setDOB(date);
      setFormatedDob(formattedDOB);
    }
  };

  const capitalizeFirstLetter = (str) => {
    if (!str) return "";
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  const gallaryData = () => {
    loader(true);
    ApiClient.get(`user/detail`, { id: user?.activeUser?.id }).then((res) => {
      if (res.success) {
        let value = res.data;
        let payload = { ...userType };
        let oarr = Object.keys(userType);
        oarr.map((itm) => {
          payload[itm] = value[itm] ?? (Array.isArray(userType[itm]) ? [] : "");
        });
        setForm({
          ...payload,
          tags: Array.isArray(value.tags) ? value.tags : [],
          firstName: capitalizeFirstLetter(value.firstName),
          lastName: capitalizeFirstLetter(value.lastName),
          platforms: res?.data?.propertyType || [],
          logo1: value.logo1 || "",
          affiliateSignupText: value.affiliateSignupText || "",
          payout_amount: value.payout_amount || "", // Added payout_amount
          sub_domain: value.sub_domain || "",
          paymentMethodType: value.paymentMethodType || "",
        });
        setFormData(payload);
        setWebsites(value?.affiliate_website || [""]);
        setData(res.data);
        setPlatforms(res?.data?.propertyType || []);
        setSelectedItems({
          categories: res.data.category_id || [],
          subCategories: res.data.sub_category_id || [],
          subSubCategories: res.data.sub_child_category_id || [],
        });
      }
      loader(false);
    });
  };

  const getError = (key) => {
    return formModel.getError("profileForm", key);
  };

  const isValidJpgImage = (file) => {
    if (!file) return false;
    const allowedMimeTypes = ["image/jpeg", "image/jpg"];
    const hasValidExt = /\.(jpe?g)$/i.test(file.name || "");
    return allowedMimeTypes.includes(file.type?.toLowerCase()) && hasValidExt;
  };

  // Separate upload function for profile image
  const uploadImage = (e) => {
    let files = e.target.files;
    let file = files?.item(0);
    if (!file) return;

    if (!isValidJpgImage(file)) {
      e.target.value = "";
      toast.error("Only JPG and JPEG image formats are supported.");
      return;
    }

    setForm((prev) => ({ ...prev, baseImg: e.target.value }));
    setImageLoader(true);
    ApiClient.postFormData("upload/image?modelName=users", {
      file: file,
      modelName: "users",
    }).then((res) => {
      if (res.data) {
        let image = res?.data?.fullpath;
        setForm((prev) => ({ ...prev, image: `images/users/${image}`, baseImg: "" }));
      }
      setImageLoader(false);
    }).catch(() => {
      setImageLoader(false);
    });
  };

  // Separate upload function for logo1
  const uploadLogo1 = (e) => {
    let files = e.target.files;
    let file = files?.item(0);
    if (!file) return;

    if (!isValidJpgImage(file)) {
      e.target.value = "";
      toast.error("Only JPG and JPEG image formats are supported.");
      return;
    }

    setForm((prev) => ({ ...prev, baseLogo1: e.target.value }));
    setLogoLoader(true);
    ApiClient.postFormData("upload/image?modelName=users", {
      file: file,
      modelName: "users",
    }).then((res) => {
      if (res.data) {
        let image = res?.data?.fullpath;
        setForm((prev) => ({ ...prev, logo1: `images/users/${image}`, baseLogo1: "" }));
      }
      setLogoLoader(false);
    }).catch(() => {
      setLogoLoader(false);
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    let invalid = methodModel.getFormError(formValidation, form);
    if (form?.dialCode == "") return;
    if (form?.mobileNo == "") return;
    if (invalid) return;
    if (user?.role == "affiliate" && !form?.affiliate_type) return;

    let value = {
      ...form,
      firstName: capitalizeFirstLetter(form.firstName),
      lastName: capitalizeFirstLetter(form.lastName),
      currencies: Array.isArray(form?.currencies) ? form.currencies : [],
      tags: Array.isArray(form?.tags) ? form.tags : [],
      social_media_platforms: selectedItems1 || [],
      affiliate_website: websites,
      lat: selectedLocation?.lat?.toString(),
      lng: selectedLocation?.lng?.toString(),
      address: selectedLocation?.address || address,
      country: selectedLocation?.country || form?.country,
      state: selectedLocation?.state || form?.state,
      city: selectedLocation?.city || form?.city,
      pincode: selectedLocation?.pincode || form?.pincode,
      accountholder_name: formData?.accountholder_name,
      routing_number: formData?.routing_number,
      account_number: formData?.account_number,
      ssn_number: formData?.ssn_number,
      company_name: formData?.company_name,
      propertyType: form?.platforms,
      category_id: selectedItems?.categories,
      sub_category_id: selectedItems?.subCategories,
      sub_child_category_id: selectedItems?.subSubCategories,
      logo1: form?.logo1,
      affiliateSignupText: form?.affiliateSignupText,
      payout_amount: form?.payout_amount, // Added payout_amount
      ...(form?.paymentMethodType ? { paymentMethodType: form.paymentMethodType } : {}),
    };
    delete value?.platforms;
    delete value?.websites;
    if (!value?.userName) {
      delete value.userName;
    }
    if (!value?.cat_type) {
      delete value?.cat_type;
    }
    if (!value?.sub_category_id) {
      delete value?.sub_category_id;
    }
    if (!value?.category_id) {
      delete value?.category_id;
    }
    if (!value?.sub_child_category_id) {
      delete value?.sub_child_category_id;
    }
    delete value.category_name;
    delete value.role;
    delete value.addedBy;

    if (!form?.affiliate_group) {
      delete value.affiliate_group;
    }

    if (user?.role != "affiliate") {
      delete value.affiliate_type;
    }

    loader(true);
    ApiClient.put("edit/profile", value).then((res) => {
      if (res.success) {
        let uUser = { ...user, ...value };
        crendentialModel.setUser(uUser);
        history.push("/profile");
        toast.success(res.message);
      }
      // toast.error(res.error.message);
      loader(false);
    });
  };

  const handleSelect = async (suggestionOrAddress) => {
    setShowAddressDropdown(false);
    try {
      const resolved =
        typeof suggestionOrAddress === "string"
          ? { address: suggestionOrAddress, city: "", state: "", country: "", pincode: "" }
          : await resolveAddressSuggestion(suggestionOrAddress);

      const selectedLocation = {
        address: resolved.address,
        city: resolved.city,
        state: resolved.state,
        country: resolved.country,
        pincode: resolved.pincode,
        ...(resolved.lat !== undefined ? { lat: resolved.lat } : {}),
        ...(resolved.lng !== undefined ? { lng: resolved.lng } : {}),
      };

      setSelectedLocation(selectedLocation);
      setForm((prevForm) => ({
        ...prevForm,
        address: resolved.address,
        city: selectedLocation?.city || prevForm.city,
        state: selectedLocation?.state || prevForm.state,
        country: selectedLocation?.country || prevForm.country,
        pincode: selectedLocation?.pincode || prevForm.pincode,
      }));
      setAddress(resolved.address);
      sendLocationToApi(selectedLocation);
    } catch (error) {
      // console.error('Error:', error);
    }
  };

  useEffect(() => {
    loadGooglePlacesScript(environment?.map_api_key);
  }, []);

  useEffect(() => {
    if (user) {
      gallaryData();
    }
  }, []);

  const getCategory = (p = {}) => {
    let url = `categoryWithSub?page&count&search&cat_type=${user?.role == "affiliate" ? "promotional_models" : "advertiser_categories"
      }&status=active`;
    ApiClient.get(url).then((res) => {
      if (res.success) {
        const data = res.data.data
          .map((data) => (data.parent_cat_name ? data : undefined))
          .filter((item) => item !== undefined);
        setCategory(data);
      }
    });
  };

  const handleChange = (newAddress) => {
    setAddress(newAddress);
    if (addressTimerRef.current) clearTimeout(addressTimerRef.current);

    if (!newAddress || newAddress.trim().length < 2) {
      setAddressSuggestions([]);
      setShowAddressDropdown(false);
      setIsSearchingAddress(false);
      return;
    }

    setIsSearchingAddress(true);
    setShowAddressDropdown(true);
    addressTimerRef.current = setTimeout(async () => {
      const results = await fetchAddressSuggestions(newAddress);
      setAddressSuggestions(results);
      if (results.length === 0) {
        setShowAddressDropdown(false);
      }
      setIsSearchingAddress(false);
    }, 300);
  };

  const handleFeatureCheckbox = (item) => {
    if (selectedItems1.includes(item)) {
      setSelectedItems1(selectedItems1.filter((selected) => selected !== item));
      setForm((prevForm) => ({
        ...prevForm,
        [`${item}_username`]: "",
        [`${item}_profile_link`]: "",
      }));
    } else {
      setSelectedItems1([...selectedItems1, item]);
    }
  };

  useEffect(() => {
    setSelectedItems1(form?.social_media_platforms);
  }, [form?.social_media_platforms]);

  useEffect(() => {
    getCategory();
  }, []);

  return (
    <>
      <Html
        handleSubmit={handleSubmit}
        setForm={setForm}
        form={form}
        uploadImage={uploadImage}
        uploadLogo1={uploadLogo1}
        getError={getError}
        submitted={submitted}
        category={category}
        changeSubCategory={changeSubCategory}
        address={address}
        addressSuggestions={addressSuggestions}
        isSearchingAddress={isSearchingAddress}
        showAddressDropdown={showAddressDropdown}
        setShowAddressDropdown={setShowAddressDropdown}
        handleSelect={handleSelect}
        handleChange={handleChange}
        setChangeSubCategory={setChangeSubCategory}
        selectedItems1={selectedItems1}
        setSelectedItems1={setSelectedItems1}
        selectedItems={selectedItems}
        setSelectedItems={setSelectedItems}
        handleFeatureCheckbox={handleFeatureCheckbox}
        imageLoader={imageLoader} // Separate loader for image
        logoLoader={logoLoader} // Separate loader for logo
        selectedLocation={selectedLocation}
        setSelectedLocation={setSelectedLocation}
        formData={formData}
        setFormData={setFormData}
        dob={dob}
        setDOB={setDOB}
        handleDateChange={handleDateChange}
        user={user}
        handleCategoryChange={handleCategoryChange}
        handleSubcategoryChange={handleSubcategoryChange}
        handleSubsubcategoryChange={handleSubsubcategoryChange}
        selectedCategory={selectedCategory}
        selectedSubcategory={selectedSubcategory}
        selectedSubSubcategory={selectedSubSubcategory}
        history={history}
        websites={websites}
        setWebsites={setWebsites}
        platforms={platforms}
        setPlatforms={setPlatforms}
      />
    </>
  );
};

export default EditProfile;