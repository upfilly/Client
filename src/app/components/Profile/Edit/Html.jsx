import React, { useEffect, useState, useRef } from 'react';
import methodModel from '@/methods/methods';
import './style.scss';
import Link from 'next/link';
import PhoneInput from 'react-phone-input-2'
import 'react-phone-input-2/lib/style.css';
import SelectDropdown from '../../common/SelectDropdown';
import MultiSelectDropdown from '../../../campaign/MultiSelectDropdownData'
import 'react-datepicker/dist/react-datepicker.css';
// import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import dynamic from 'next/dynamic';
import ApiClient from '@/methods/api/apiClient';
import { IoClose } from "react-icons/io5";
import { FiPlus } from "react-icons/fi";
import { CurencyData } from '@/methods/currency';
import MultiSelectValue from '../../common/MultiSelectValue';
import PropertyDataEntry from './SocialPlatForm'
import { Currency } from 'lucide-react';

const DynamicReactQuill = dynamic(() => import('react-quill'), { ssr: false });

const Html = ({
  user,
  imageLoader, // Separate loader for image
  logoLoader, // Separate loader for logo
  selectedItems1,
  handleFeatureCheckbox,
  handleSubmit,
  setChangeSubCategory,
  handleChange,
  handleSelect,
  address,
  addressSuggestions = [],
  isSearchingAddress = false,
  showAddressDropdown = false,
  setShowAddressDropdown,
  changeSubCategory,
  formData,
  setFormData,
  form,
  getError,
  selectedItems,
  setSelectedItems,
  setSelectedItems1,
  uploadImage,
  uploadLogo1,
  submitted,
  category,
  setForm,
  websites,
  platforms,
  setPlatforms,
  setWebsites,
  history,
}) => {
  const [inputFocused, setInputFocused] = useState(false)
  const locationWrapperRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (locationWrapperRef.current && !locationWrapperRef.current.contains(e.target)) {
        setShowAddressDropdown?.(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [setShowAddressDropdown]);
  const [categories, setCategories] = useState([]);
  const data = ["youtube", "X(formerly Twitter)", "instagram", "linkedin"]
  const [isOpen, setIsOpen] = useState(false);
  const [newItem, setNewItem] = useState("");
  const [customItems, setCustomItems] = useState(data);
  const allTimeZone = [
    { "name": "Pacific/Midway", "id": "Pacific/Midway" },
    { "name": "US/Samoa", "id": "US/Samoa" },
    { "name": "US/Hawaii", "id": "US/Hawaii" },
    { "name": "US/Alaska", "id": "US/Alaska" },
    { "name": "US/Pacific", "id": "US/Pacific" },
    { "name": "America/Tijuana", "id": "America/Tijuana" },
    { "name": "US/Arizona", "id": "US/Arizona" },
    { "name": "US/Mountain", "id": "US/Mountain" },
    { "name": "America/Chihuahua", "id": "America/Chihuahua" },
    { "name": "America/Mazatlan", "id": "America/Mazatlan" },
    { "name": "America/Mexico_City", "id": "America/Mexico_City" },
    { "name": "America/Monterrey", "id": "America/Monterrey" },
    { "name": "Canada/Saskatchewan", "id": "Canada/Saskatchewan" },
    { "name": "US/Central", "id": "US/Central" },
    { "name": "US/Eastern", "id": "US/Eastern" },
    { "name": "US/East-Indiana", "id": "US/East-Indiana" },
    { "name": "America/Bogota", "id": "America/Bogota" },
    { "name": "America/Lima", "id": "America/Lima" },
    { "name": "America/Caracas", "id": "America/Caracas" },
    { "name": "Canada/Atlantic", "id": "Canada/Atlantic" },
    { "name": "America/La_Paz", "id": "America/La_Paz" },
    { "name": "America/Santiago", "id": "America/Santiago" },
    { "name": "Canada/Newfoundland", "id": "Canada/Newfoundland" },
    { "name": "America/Buenos_Aires", "id": "America/Buenos_Aires" },
    { "name": "Greenland", "id": "Greenland" },
    { "name": "Atlantic/Stanley", "id": "Atlantic/Stanley" },
    { "name": "Atlantic/Azores", "id": "Atlantic/Azores" },
    { "name": "Atlantic/Cape_Verde", "id": "Atlantic/Cape_Verde" },
    { "name": "Africa/Casablanca", "id": "Africa/Casablanca" },
    { "name": "Europe/Dublin", "id": "Europe/Dublin" },
    { "name": "Europe/Lisbon", "id": "Europe/Lisbon" },
    { "name": "Europe/London", "id": "Europe/London" },
    { "name": "Africa/Monrovia", "id": "Africa/Monrovia" },
    { "name": "Europe/Amsterdam", "id": "Europe/Amsterdam" },
    { "name": "Europe/Belgrade", "id": "Europe/Belgrade" },
    { "name": "Europe/Berlin", "id": "Europe/Berlin" },
    { "name": "Europe/Bratislava", "id": "Europe/Bratislava" },
    { "name": "Europe/Brussels", "id": "Europe/Brussels" },
    { "name": "Europe/Budapest", "id": "Europe/Budapest" },
    { "name": "Europe/Copenhagen", "id": "Europe/Copenhagen" },
    { "name": "Europe/Ljubljana", "id": "Europe/Ljubljana" },
    { "name": "Europe/Madrid", "id": "Europe/Madrid" },
    { "name": "Europe/Paris", "id": "Europe/Paris" },
    { "name": "Europe/Prague", "id": "Europe/Prague" },
    { "name": "Europe/Rome", "id": "Europe/Rome" },
    { "name": "Europe/Sarajevo", "id": "Europe/Sarajevo" },
    { "name": "Europe/Skopje", "id": "Europe/Skopje" },
    { "name": "Europe/Stockholm", "id": "Europe/Stockholm" },
    { "name": "Europe/Vienna", "id": "Europe/Vienna" },
    { "name": "Europe/Warsaw", "id": "Europe/Warsaw" },
    { "name": "Europe/Zagreb", "id": "Europe/Zagreb" },
    { "name": "Europe/Athens", "id": "Europe/Athens" },
    { "name": "Europe/Bucharest", "id": "Europe/Bucharest" },
    { "name": "Africa/Cairo", "id": "Africa/Cairo" },
    { "name": "Africa/Harare", "id": "Africa/Harare" },
    { "name": "Europe/Helsinki", "id": "Europe/Helsinki" },
    { "name": "Europe/Istanbul", "id": "Europe/Istanbul" },
    { "name": "Asia/Jerusalem", "id": "Asia/Jerusalem" },
    { "name": "Europe/Kiev", "id": "Europe/Kiev" },
    { "name": "Europe/Minsk", "id": "Europe/Minsk" },
    { "name": "Europe/Moscow", "id": "Europe/Moscow" },
    { "name": "Asia/Baghdad", "id": "Asia/Baghdad" },
    { "name": "Asia/Kuwait", "id": "Asia/Kuwait" },
    { "name": "Africa/Nairobi", "id": "Africa/Nairobi" },
    { "name": "Asia/Riyadh", "id": "Asia/Riyadh" },
    { "name": "Europe/Volgograd", "id": "Europe/Volgograd" },
    { "name": "Asia/Tehran", "id": "Asia/Tehran" },
    { "name": "Asia/Dubai", "id": "Asia/Dubai" },
    { "name": "Asia/Baku", "id": "Asia/Baku" },
    { "name": "Asia/Yerevan", "id": "Asia/Yerevan" },
    { "name": "Asia/Kabul", "id": "Asia/Kabul" },
    { "name": "Asia/Yekaterinburg", "id": "Asia/Yekaterinburg" },
    { "name": "Asia/Tashkent", "id": "Asia/Tashkent" },
    { "name": "Asia/Karachi", "id": "Asia/Karachi" },
    { "name": "Asia/Calcutta", "id": "Asia/Calcutta" },
    { "name": "Asia/Kolkata", "id": "Asia/Kolkata" },
    { "name": "Asia/Kathmandu", "id": "Asia/Kathmandu" },
    { "name": "Asia/Novosibirsk", "id": "Asia/Novosibirsk" },
    { "name": "Asia/Rangoon", "id": "Asia/Rangoon" },
    { "name": "Asia/Bangkok", "id": "Asia/Bangkok" },
    { "name": "Asia/Krasnoyarsk", "id": "Asia/Krasnoyarsk" },
    { "name": "Asia/Hong_Kong", "id": "Asia/Hong_Kong" },
    { "name": "Asia/Irkutsk", "id": "Asia/Irkutsk" },
    { "name": "Australia/Perth", "id": "Australia/Perth" },
    { "name": "Asia/Kuala_Lumpur", "id": "Asia/Kuala_Lumpur" },
    { "name": "Asia/Singapore", "id": "Asia/Singapore" },
    { "name": "Asia/Taipei", "id": "Asia/Taipei" },
    { "name": "Australia/Adelaide", "id": "Australia/Adelaide" },
    { "name": "Australia/Darwin", "id": "Australia/Darwin" },
    { "name": "Asia/Yakutsk", "id": "Asia/Yakutsk" },
    { "name": "Australia/Brisbane", "id": "Australia/Brisbane" },
    { "name": "Australia/Hobart", "id": "Australia/Hobart" },
    { "name": "Australia/Sydney", "id": "Australia/Sydney" },
    { "name": "Pacific/Guam", "id": "Pacific/Guam" },
    { "name": "Asia/Vladivostok", "id": "Asia/Vladivostok" },
    { "name": "Pacific/Auckland", "id": "Pacific/Auckland" },
    { "name": "Pacific/Fiji", "id": "Pacific/Fiji" },
    { "name": "Asia/Kamchatka", "id": "Asia/Kamchatka" },
    { "name": "Pacific/Tongatapu", "id": "Pacific/Tongatapu" }
  ]

  console.log(form, "hjhjhjhjhj")

  const handleAddNewItem = () => {
    if (newItem.trim() !== "" && !customItems.includes(newItem)) {
      setCustomItems([...customItems, newItem]);
      setNewItem(""); // Clear input
    }
  };

  const handleRemoveItem = (itemToRemove) => {
    setCustomItems(customItems.filter((item) => item !== itemToRemove));
    setSelectedItems1(selectedItems1.filter((item) => item !== itemToRemove));

    // Remove related form values
    setForm((prevForm) => {
      const updatedForm = { ...prevForm };
      delete updatedForm[`${itemToRemove}_username`];
      delete updatedForm[`${itemToRemove}_profile_link`];
      return updatedForm;
    });
  };

  const handleWebsiteChange = (index, value) => {
    const newWebsites = [...websites];
    newWebsites[index] = value;
    setWebsites(newWebsites);
  };

  const addWebsite = () => {
    setWebsites([...websites, '']);
  };

  const removeWebsite = (index) => {
    const newWebsites = websites.filter((_, i) => i !== index);
    setWebsites(newWebsites);
  };

  const pattern = /(https:\/\/www\.|http:\/\/www\.|https:\/\/|http:\/\/)?[a-zA-Z]{2,}(\.[a-zA-Z]{2,})(\.[a-zA-Z]{2,})?\/[a-zA-Z0-9]{2,}|((https:\/\/www\.|http:\/\/www\.|https:\/\/|http:\/\/)?[a-zA-Z]{2,}(\.[a-zA-Z]{2,})(\.[a-zA-Z]{2,})?)|(https:\/\/www\.|http:\/\/www\.|https:\/\/|http:\/\/)?[a-zA-Z0-9]{2,}\.[a-zA-Z0-9]{2,}\.[a-zA-Z0-9]{2,}(\.[a-zA-Z0-9]{2,})?/g;

  const eighteenYearsAgo = new Date();
  eighteenYearsAgo.setFullYear(eighteenYearsAgo.getFullYear() - 18);

  const addTag = () => {
    if (changeSubCategory) {
      setForm({
        ...form,
        tags: [...form.tags, changeSubCategory],
      });
      setChangeSubCategory('');
    }
  };

  const getCategory = () => {
    let url = `categoryWithSub?page&count&search&cat_type=${user?.role == "affiliate" ? "promotional_models,property_types" : "advertiser_categories"}&status=active`;
    ApiClient.get(url).then((res) => {
      if (res.success) {
        const data = res.data.data
          .map(data => data.parent_cat_name ? data : undefined)
          .filter(item => item !== undefined);
        setCategories(data);
      }
    });
  };

  useEffect(() => {
    getCategory()
  }, [])

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag();
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (name === 'routing_number' && value.length > 9) {
      return;
    }

    if (name === 'account_number' && value.length > 12) {
      return;
    }

    if (name === 'ssn_number' && value.length > 9) {
      return;
    }

    const fieldValue = type === 'checkbox' ? checked : value;
    setFormData({ ...formData, [name]: fieldValue });
  }

  const cancele = (item, type) => {
    const data1 = form?.[type]?.filter(data => data != item)
    setForm({
      ...form,
      [type]: data1
    })
    return data1
  }

  return (
    <>
      <div className='padding60'>
        <div className='container'>
          <form
            name="profileForm"
            className="w-100"
            onSubmit={handleSubmit}
          >

            <div className='card mb-3'>
              <div className='card-header'>
                <div className='main_title_head d-flex gap-3 align-items-center'>
                  <button type='button' className='btn   rounded-2' onClick={() => history.push("/profile")}><i class="fa fa-arrow-left " aria-hidden="true"></i></button>

                  <h3>  User Details</h3>
                </div>
              </div>
              <div className='card-body p-3'>
                <div className='row'>
                  {/* Profile Image Section */}
                  <div className='col-12 col-sm-12 col-md-12 col-lg-12'>
                    <div className='profile-edit-sec  flex-wrap  mb-3'>
                      <label className="">
                        <img src={methodModel.userImg(form && form.image)} className="profileuserimg" />
                      </label>

                      <div className='d-flex gap-2 align-items-center width-profile '>

                        {imageLoader ?
                          <div className="text-success text-center mt-5 top_loading">Uploading Profile Image... <i className="fa fa-spinner fa-spin"></i></div>
                          : <div>
                            <label className="btn btn-primary  edit_btns mb-0">
                              <input
                                id="bannerImage"
                                type="file"
                                className="d-none"
                                accept=".jpg,.jpeg,image/jpeg"
                                value={form.baseImg ? form.baseImg : ''}
                                onChange={(e) => { uploadImage(e); }}
                              />{form.image ? '  Change' : 'Upload'} Profile Image</label>
                          </div>}
                        <div>
                          {form.image ? <label className="btn btn-secondary mb-0 edit_btns" onClick={e => setForm({ ...form, image: "" })}>Remove Profile Image</label> : <></>}
                        </div>
                        {submitted && getError('image')?.invalid ? <div className="invalid-feedback d-block">Profile Image is required</div> : <></>}
                      </div>
                    </div>
                  </div>

                  {/* Logo1 Upload Section */}
                  <div className='col-12 col-sm-12 col-md-12 col-lg-12'>
                    <div className='profile-edit-sec  flex-wrap  mb-3'>
                      <label className="">
                        <img src={methodModel.nologoImg(form && form.logo1)} className="profileuserimg" />
                      </label>

                      <div className='d-flex gap-2 align-items-center width-profile '>

                        {logoLoader ?
                          <div className="text-success text-center mt-5 top_loading">Uploading Logo... <i className="fa fa-spinner fa-spin"></i></div>
                          : <div>
                            <label className="btn btn-primary  edit_btns mb-0">
                              <input
                                type="file"
                                className="d-none"
                                accept=".jpg,.jpeg,image/jpeg"
                                value={form.baseLogo1 ? form.baseLogo1 : ''}
                                onChange={(e) => { uploadLogo1(e); }}
                              />{form.logo1 ? '  Change' : 'Upload'} Logo</label>
                          </div>}
                        <div>
                          {form.logo1 ? <label className="btn btn-secondary mb-0 edit_btns" onClick={e => setForm({ ...form, logo1: "" })}>Remove Logo</label> : <></>}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className='col-12 col-sm-12 col-md-12 col-lg-12'>
                    <div className='edit-user-details'>

                      <div className='row'>
                        <div className='col-12 col-sm-12 col-md-6 form-group custom-input'>
                          <label>{form?.sub_domain ? 'Sub Domain' : 'UserName'}<span className='star'>*</span></label>
                          <div>
                            <input
                              type="text"
                              className="form-control"
                              placeholder={form?.sub_domain ? 'Sub Domain' : 'Enter Name'}
                              name={form?.sub_domain ? 'sub_domain' : 'userName'}
                              value={form?.sub_domain || form?.userName || ''}
                              disabled
                            />
                          </div>
                        </div>

                        <div className='col-12 col-sm-12 col-md-6 form-group custom-input'>
                          <label>First Name<span className='star'>*</span></label>
                          <div>
                            <input
                              type="text"
                              className="form-control"
                              placeholder="Enter Name"
                              name='fullName'
                              value={form.firstName}
                              onChange={e => setForm({ ...form, firstName: e.target.value })}
                            />
                            {submitted && !form?.firstName ? <div className="invalid-feedback d-block">Name is Required</div> : <></>}
                          </div>
                        </div>

                        <div className='col-12 col-sm-12 col-md-6 form-group custom-input'>
                          <label>Last Name<span className='star'>*</span></label>
                          <div>
                            <input
                              type="text"
                              className="form-control"
                              placeholder="Enter Last Name"
                              name='lastName'
                              value={form.lastName}
                              onChange={e => setForm({ ...form, lastName: e.target.value })}
                            />
                          </div>
                        </div>

                        <div className='col-12 col-sm-12 col-md-6 form-group custom-input'>
                          <label className='d-block'>Email</label>
                          <div>
                            <input
                              type="email"
                              className="form-control"
                              placeholder="Enter Name"
                              value={form.email ? form.email : ''}
                              disabled
                            />
                          </div>
                        </div>

                        <div className="col-12 col-sm-12 col-md-6 form-group custom-input">
                          <label>Mobile No<span className='star'>*</span></label>
                          <div className='w-100'>
                            <div className="phoneInput w-100 ">
                              <div className='dailCode phn-code'>
                                <PhoneInput
                                  international
                                  country="us"
                                  defaultValue="+1"
                                  value={form?.dialCode}
                                  className="input_number"
                                  onChange={phone => setForm({ ...form, dialCode: phone })}
                                  readOnly={true}
                                  placeholder="+1"
                                  enableSearch
                                />
                              </div>
                              <input
                                type="text"
                                name='mobileNo'
                                className="form-control overlap_mobile"
                                placeholder='Mobile No.'
                                value={form && form.mobileNo}
                                minLength="10"
                                maxLength={12}
                                onChange={e => setForm({ ...form, mobileNo: methodModel.isNumber(e) })}
                              />
                            </div>
                            {submitted && getError('dialCode').invalid ? <div className="invalid-feedback d-block">Invalid country code</div> : <></>}
                            {submitted && getError('mobileNo').invalid && !getError('dialCode').invalid ? <div className="invalid-feedback d-block">Min Length is 10</div> : <></>}
                            {submitted && !form?.mobileNo && !form?.dialCode ? <div className="invalid-feedback d-block"> DailCode is Required*   Mobile Number is Required* </div> : submitted && !form?.mobileNo ? <div className="invalid-feedback d-block">Mobile Number is Required*</div> : <></>}
                          </div>

                        </div>

                        <div className="col-12 col-sm-12 col-md-6 mb-3 custom-dropdown">
                          <div className='form-group w-100'>
                            <label>Gender<span className="star">*</span></label>
                            <div className="select_row">
                              <SelectDropdown theme='search'
                                id="statusDropdown"
                                className='gander_drop'
                                displayValue="name"
                                placeholder="Select Gender"
                                intialValue={form?.gender}
                                result={e => { setForm({ ...form, gender: e.value }) }}
                                options={[
                                  { id: 'male', name: 'Male' },
                                  { id: 'female', name: 'Female' },
                                  { id: 'others', name: 'Rather Not Say' },
                                ]}
                              />
                            </div>
                            {submitted && !form?.gender ? <div className="invalid-feedback d-block">Gender is Required</div> : <></>}
                          </div>
                        </div>

                        <div className="col-12 col-sm-12 col-md-6 form-group custom-input">
                          <label>Role</label>
                          <div>
                            <input
                              type="text"
                              className="form-control text-capitalize"
                              placeholder="Enter Name"
                              value={form?.role}
                              disabled
                            />
                          </div>
                        </div>

                        <div className='col-12 col-sm-12 col-md-6 mb-3 custom-dropdown'>
                          <div className='form-group w-100'>
                            <div className="select_drop ">
                              <label>Timezone</label>
                              <div className="select_row">
                                <SelectDropdown
                                  theme='search'
                                  id="statusDropdown"
                                  displayValue="name"
                                  placeholder="Select"
                                  intialValue={form?.timezone}
                                  result={e => setForm({ ...form, timezone: e.value })}
                                  options={allTimeZone}
                                />
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className='col-12 col-sm-12 col-md-6 mb-3 custom-dropdown'>
                          <div className='form-group w-100'>
                            <div className="select_drop ">
                              <label>Currency</label>
                              <div className="select_row">
                                <MultiSelectValue
                                  theme='search'
                                  id="statusDropdown"
                                  displayValue="name"
                                  placeholder="Select"
                                  intialValue={form?.currencies}
                                  result={e => setForm({ ...form, currencies: e.value })}
                                  options={CurencyData}
                                />
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Add Payout Amount Field */}
                        {user?.role == 'affiliate' && <div className='col-12 col-sm-12 col-md-6 form-group custom-input'>
                          <label>Payout Amount</label>
                          <div>
                            <input
                              type="number"
                              className="form-control"
                              placeholder="Enter Payout Amount"
                              name='payout_amount'
                              value={form.payout_amount || ''}
                              min="0"
                              step="0.01"
                              onChange={e => setForm({ ...form, payout_amount: e.target.value })}
                            />
                          </div>
                        </div>}

                        <div className=" col-12 col-sm-12 col-md-12">
                          <label>Description</label>
                          <div className="descript_editpro">
                            <DynamicReactQuill
                              theme="snow"
                              value={form?.description ? form?.description : ''}
                              onChange={(newValue) => {
                                setForm((prev) => ({
                                  ...prev,
                                  description: newValue
                                }))
                              }}
                              className='tuncketcls'
                              modules={{
                                toolbar: [
                                  [{ 'header': '1' }, { 'header': '2' }, { 'font': [] }],
                                  [{ size: [] }],
                                  ['bold', 'italic', 'underline', 'strike', 'blockquote'],
                                  [{ 'list': 'ordered' }, { 'list': 'bullet' },
                                  { 'indent': '-1' }, { 'indent': '+1' }],
                                  ['link', 'image', 'video'],
                                  ['clean']
                                ],
                              }}
                              formats={[
                                'header', 'font', 'size',
                                'bold', 'italic', 'underline', 'strike', 'blockquote',
                                'list', 'bullet', 'indent',
                                'link', 'image', 'video'
                              ]}
                              bounds={'.app'}
                            />
                          </div>
                        </div>

                        {/* Affiliate Signup Text Editor */}
                        <div className=" col-12 col-sm-12 col-md-12 mt-3">
                          <label>Affiliate Signup Text</label>
                          <div className="descript_editpro">
                            <DynamicReactQuill
                              theme="snow"
                              value={form?.affiliateSignupText ? form?.affiliateSignupText : ''}
                              onChange={(newValue) => {
                                setForm((prev) => ({
                                  ...prev,
                                  affiliateSignupText: newValue
                                }))
                              }}
                              className='tuncketcls'
                              modules={{
                                toolbar: [
                                  [{ 'header': '1' }, { 'header': '2' }, { 'font': [] }],
                                  [{ size: [] }],
                                  ['bold', 'italic', 'underline', 'strike', 'blockquote'],
                                  [{ 'list': 'ordered' }, { 'list': 'bullet' },
                                  { 'indent': '-1' }, { 'indent': '+1' }],
                                  ['link', 'image', 'video'],
                                  ['clean']
                                ],
                              }}
                              formats={[
                                'header', 'font', 'size',
                                'bold', 'italic', 'underline', 'strike', 'blockquote',
                                'list', 'bullet', 'indent',
                                'link', 'image', 'video'
                              ]}
                              bounds={'.app'}
                            />
                          </div>
                        </div>

                      </div>
                    </div>
                  </div>
                </div>
              </div>

            </div>

            <div className='mt-4 mb-3'>
              <div className='row'>
                <div className='col-12 col-sm-12 col-md-12 col-lg-8'>
                  <div className='card mb-4'>
                    <div className='card-header'>
                      <div className='main_title_head'>
                        <h3>User Information</h3>
                      </div>
                    </div>
                    <div className='card-body'>
                      <div className='row'>
                        {user?.role !== "admin" &&
                          user?.role !== "white_lable" &&
                          !user?.sub_domain && (
                            <div className="col-md-12 mb-3 custom-dropdown">
                              <div className='w-100'>
                                <label className='d-block'>Select Category<span className="star">*</span></label>
                                <div className="drops category-input">
                                  <MultiSelectDropdown
                                    isOpen={isOpen}
                                    setIsOpen={setIsOpen}
                                    data={categories}
                                    selectedItems={selectedItems}
                                    setSelectedItems={setSelectedItems}
                                  />
                                </div>
                              </div>
                            </div>
                          )}

                        {user?.role == 'affiliate' &&
                          <div className='col-12 col-sm-12 col-md-6 mb-3 custom-dropdown'>
                            <div className='form-group w-100'>
                              <div className="select_drop ">
                                <label>Type</label>
                                <div className="select_row">
                                  <SelectDropdown theme='search'
                                    id="statusDropdown"
                                    displayValue="name"
                                    placeholder="Select Type"
                                    intialValue={form?.affiliate_type}
                                    result={e => setForm({ ...form, affiliate_type: e.value })}
                                    options={[{ name: 'Business', id: 'business' }, { name: 'Individual', id: 'individual' }]}
                                  />
                                </div>
                                {submitted && !form?.affiliate_type ? <div className="invalid-feedback d-block">Affiliate Type is Required</div> : <></>}

                              </div>
                            </div>
                          </div>}

                        <><>
                          <div className="col-12 col-sm-12 col-md-6 mb-3" ref={locationWrapperRef}>
                            <div className="form-group custom-input">
                              <label className="label-set">Location</label>
                              <div className="address-autocomplete-wrapper">
                                <input
                                  type="text"
                                  className="form-control"
                                  value={address || ''}
                                  onChange={(e) => handleChange(e.target.value)}
                                  onFocus={() => {
                                    setInputFocused(true);
                                    if (addressSuggestions.length > 0 && (address || '').trim().length >= 2) {
                                      setShowAddressDropdown?.(true);
                                    }
                                  }}
                                  onBlur={() => setInputFocused(false)}
                                  autoComplete="off"
                                  placeholder="Enter an address..."
                                />
                                {showAddressDropdown && (
                                  <div className="address-suggestions-dropdown">
                                    {isSearchingAddress && addressSuggestions.length === 0 ? (
                                      <div className="address-suggestion-loading">Searching addresses...</div>
                                    ) : (
                                      addressSuggestions.map((item) => (
                                        <button
                                          key={item.id}
                                          type="button"
                                          className="address-suggestion-item"
                                          onMouseDown={(e) => {
                                            e.preventDefault();
                                            handleSelect(item);
                                          }}
                                        >
                                          <i className="fa-solid fa-location-dot suggestion-pin"></i>
                                          <span>{item.description}</span>
                                        </button>
                                      ))
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </>
                          <div className='col-12 col-sm-12 col-md-6 mb-3'>
                            <div className="form-group custom-input">
                              <label className='label-set'>Country</label>
                              <input type="text" value={form?.country || ''} onChange={(e) => setForm({ ...form, country: e.target.value })} className="form-control" id="profileCountryInput" />
                            </div>
                          </div>
                          <div className='col-12 col-sm-12 col-md-6 mb-3'>
                            <div className="form-group custom-input">
                              <label className='label-set'>City</label>
                              <input type="text" value={form?.city || ''} onChange={(e) => setForm({ ...form, city: e.target.value })} className="form-control" id="profileCityInput" />
                            </div>
                          </div>
                          <div className='col-12 col-sm-12 col-md-6 mb-3'>
                            <div className="form-group custom-input">
                              <label className='label-set'>Postal Code</label>
                              <input type="text" value={form?.pincode || ''} onChange={(e) => setForm({ ...form, pincode: e.target.value })} className="form-control" id="profilePincodeInput" />
                            </div>
                          </div></>

                        {user?.role != "affiliate" ? <div className="col-12 col-sm-12 col-md-6 mb-3">
                          <div className='form-group custom-input'>
                            <label className='label-set'>Website</label>
                            <input
                              type="text"
                              className="form-control"
                              placeholder='URL'
                              value={form?.website || ''}
                              onChange={e => setForm({ ...form, website: e.target.value })}
                              title="http://www.example.com"
                              pattern={pattern}
                            />
                          </div>
                        </div>
                          :
                          <div className="col-12 col-sm-12 col-md-6 mb-3">
                            <div className="form-group custom-input">
                              <label>Websites</label>
                              {websites.map((website, index) => (
                                <div key={index} className="d-flex align-items-center gap-2 mb-2">
                                  <input
                                    type="text"
                                    className="form-control flex-grow-1"
                                    placeholder="http://www.example.com"
                                    value={website}
                                    onChange={(e) => handleWebsiteChange(index, e.target.value)}
                                    title="http://www.example.com"
                                    pattern="https?://.+"
                                  />
                                  <button
                                    type="button"
                                    className="closebtn"
                                    onClick={() => removeWebsite(index)}
                                    disabled={websites.length === 1}
                                  >
                                    <IoClose />
                                  </button>
                                </div>
                              ))}
                              <button type="button" className="btn d-flex gap-2 align-items-center btn-primary mt-2" onClick={addWebsite}>
                                <FiPlus />
                                Add Website
                              </button>
                            </div>
                          </div>
                        }
                        {(form?.sub_domain || form?.paymentMethodType || user?.role !== "affiliate") && (
                          <div className="col-12 col-sm-12 col-md-6 mb-3">
                            <div className="form-group custom-input">
                              <label className="label-set">Payment Method Type</label>
                              <select
                                className="form-select form-control"
                                value={form?.paymentMethodType || ''}
                                onChange={(e) => setForm({ ...form, paymentMethodType: e.target.value })}
                              >
                                <option value="">Select Payment Method</option>
                                <option value="bank_transfer">Bank Transfer</option>
                                <option value="paypal">PayPal</option>
                                <option value="both">Both (Bank Transfer &amp; PayPal)</option>
                              </select>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                <PropertyDataEntry
                  form={form}
                  setForm={setForm}
                  platforms={platforms}
                  setPlatforms={setPlatforms} />
              </div>

            </div>
            <div className='mt-4 btn-discards'>
              <div className="text-end edit-btns d-flex gap-3 align-items-center justify-content-end">
                <Link href="/profile" className="btn  bggray ">
                  Discard
                </Link>
                <button type="submit" className="btn btn-primary">
                  Update
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default Html;