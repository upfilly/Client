'use client'

import React, { useState, useEffect } from 'react';
import ApiClient from '@/methods/api/apiClient';
import loader from '@/methods/loader';
import './profile.scss';
import methodModel from '@/methods/methods';
import crendentialModel from '@/models/credential.model';
import Link from 'next/link';
import Layout from '../components/global/layout/index';
import { useRouter } from 'next/navigation';
import { Modal, Tab, Tabs, Form, Button } from 'react-bootstrap';
import CompareTable from './CompareTable'
import ApprovalRequirementsModal from './ApprovalRequirement'
import { toast } from 'react-toastify';
import Swal from 'sweetalert2';

const Profile = () => {
  const history = useRouter()
  const user = crendentialModel.getUser()
  const [data, setData] = useState<any>();
  const [Id, setId] = useState<any>('')
  const [show, setShow] = useState(false);
  const [ActivityData, setActivityData] = useState<any>([])
  const [assosiateUserData, setAssosiateUserData] = useState([])
  const [switchUser, setSwitchUser] = useState<any>(null)
  const [bankData, setBankData] = useState<any>([])
  const [roles, setRoles] = useState<any>('')
  const [showApprovalPrompt, setShowApprovalPrompt] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [isSavingPayment, setIsSavingPayment] = useState(false);
  const [bankDetailsForm, setBankDetailsForm] = useState({
    account_holder_name: '',
    bank_name: '',
    account_number: '',
    ifsc_code: '',
    swift_bic_code: '',
    branch_name: '',
  });
  const [paypalDetailsForm, setPaypalDetailsForm] = useState({
    paypal_email: '',
  });
  const [activeTab, setActiveTab] = useState('basic-info');
  const [affiliateLink, setAffiliateLink] = useState('');

  // Country selection states
  const [showCountryModal, setShowCountryModal] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState('US');
  const [isLoading, setIsLoading] = useState(false);

  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);
  const handleApprovalPromptClose = () => setShowApprovalPrompt(false);
  const handleApprovalPromptShow = () => setShowApprovalPrompt(true);

  // Generate affiliate link
  const generateAffiliateLink = () => {
    if (user?.id || user?._id) {
      const baseUrl = window.location.origin;
      const affiliateLink = `${baseUrl}/signup/publisher?brandId=${user.id || user._id}`;
      setAffiliateLink(affiliateLink);
      return affiliateLink;
    }
    return '';
  };

  // Copy affiliate link to clipboard
  const copyAffiliateLink = () => {
    const link = affiliateLink || generateAffiliateLink();
    if (link) {
      navigator.clipboard.writeText(link).then(() => {
        toast.success('Affiliate link copied to clipboard!');
      }).catch(err => {
        console.error('Failed to copy: ', err);
        toast.error('Failed to copy affiliate link');
      });
    } else {
      toast.error('Unable to generate affiliate link');
    }
  };

  // Function to check if user is a brand
  const isBrandUser = () => {
    return user?.activeUser?.role === "brand" || roles === "brand" || user?.role === "brand";
  };

  // Function to check if all required fields are present for admin approval
  const hasUserCategory = (userData: any) => {
    return Boolean(
      (userData?.all_category && userData.all_category.length > 0) ||
      (userData?.category_id && userData.category_id.length > 0) ||
      (userData?.activeUser?.category_id && userData.activeUser.category_id.length > 0)
    );
  };

  const checkApprovalRequirements = (userData: any) => {
    if (!userData?.activeUser) return false;

    const user = userData.activeUser;
    const hasName = user?.fullName;
    const hasAddress = user?.address;
    const hasTimezone = user?.timezone;
    const hasCurrency = userData?.currencies && userData.currencies.length > 0;
    const hasPropertyType = userData?.propertyType && userData.propertyType.length > 0;
    const hasCategory = hasUserCategory(userData);

    return hasName && hasAddress && hasTimezone && hasCurrency && hasPropertyType && hasCategory;
  };

  // Get missing requirements for display
  const getMissingRequirements = (userData: any) => {
    if (!userData?.activeUser) return [];

    const user = userData.activeUser;
    const missing = [];

    if (!user?.fullName) missing.push('Name');
    if (!user?.address) missing.push('Address');
    if (!user?.timezone) missing.push('Timezone');
    if (!userData?.currencies || userData.currencies.length === 0) missing.push('Currency');
    if (!userData?.propertyType || userData.propertyType.length === 0) missing.push('Property Type');
    if (!hasUserCategory(userData)) missing.push('Category');

    return missing;
  };

  const gallaryData = (id: any) => {
    loader(true)
    ApiClient.get(`user/detail`, { id: id }).then(res => {
      if (res.success) {
        setData(res.data)
        activityLogsData(res?.data?.activeUser?.id || res?.data?.id || res?.data?._id)
      }
      loader(false)
    })
  };

  const copyToClipboard = (text: any) => {
    navigator.clipboard.writeText(text).then(() => {
      alert("Copied to clipboard: " + text);
    }).catch(err => {
      console.error('Failed to copy: ', err);
    });
  };

  const AssosiateUserData = () => {
    ApiClient.get(`getallassociatedusers`).then(res => {
      if (res.success) {
        setAssosiateUserData(res.data)
      }
    })
  };

  const activityLogsData = (id: any) => {
    loader(true)
    ApiClient.get(`activity-logs`, { account_manager_id: user?.id, user_id: id }).then(res => {
      if (res.success) {
        setActivityData(res?.data?.data)
      }
    })
  };

  const retriveAccountData = () => {
    loader(true)
    ApiClient.get(`account/retrieve`, { userId: user?.id || user?._id }).then(res => {
      if (res.success) {
        setBankData(res?.data)
      }
      loader(false)
    })
  };

  // Updated function to handle account creation with selected country
  const handleAddAccountWithCountry = () => {
    if (!selectedCountry) {
      toast.error('Please select a country');
      return;
    }

    setIsLoading(true);

    ApiClient.post(`account/create`, {
      "email": user?.email,
      "businessName": user?.fullName,
      "country": selectedCountry,
    }).then(res => {
      setIsLoading(false);
      if (res.success) {
        setShowCountryModal(false);
        window.location.href = res?.data?.url;
      } else {
        toast.error(res?.message || 'Failed to create account link');
      }
    }).catch(error => {
      setIsLoading(false);
      toast.error('An error occurred while creating account');
      console.error('Account creation error:', error);
    });
  };

  const handleDelete = (id: any) => {
    Swal.fire({
      title: 'Are you sure?',
      text: 'You won\'t be able to revert this!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'No, cancel!',
      reverseButtons: true,
    }).then((result) => {
      if (result.isConfirmed) {
        ApiClient.delete(`account/delete?accountId=${id}`).then(res => {
          if (res.success) {
            retriveAccountData();
            toast.success("Account deleted successfully.");
          }
        }).catch(error => {
          toast.error("Failed to delete account.");
        });
      } else {
        toast.info("Account deletion canceled.");
      }
    });
  };

  const handleSwitchUser = (id: any) => {
    if (id == Id) return
    loader(true)
    ApiClient.put(`changeactiveuser`, { id: id }).then(res => {
      if (res.success) {
        activityLogsData(id)
        setId(id)
      }
      loader(false)
    })
  }

  useEffect(() => {
    retriveAccountData()
    if (user) {
      gallaryData(user?.id || user?._id);
      AssosiateUserData()
      handleSwitchUser(user?.id || user?._id)
      setRoles(user?.activeUser?.role)
      // Generate affiliate link on component mount for brand users
      if (isBrandUser()) {
        generateAffiliateLink();
      }
    }
  }, []);

  // Check if user meets approval requirements
  const meetsApprovalRequirements = data ? checkApprovalRequirements(data) : false;
  const missingRequirements: any = data ? getMissingRequirements(data) : [];

  // Basic Info Tab Content
  const renderBasicInfoTab = () => (
    <div className='card p-3 rounded-3 mb-0 inner-card-one'>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 basic_info">
        <div className='main_title_head d-flex align-items-center gap-3'>
          <h3 className=''>Basic Information</h3>
          {(meetsApprovalRequirements) && (
            <div className="d-flex align-items-center gap-2">
              {user?.request_status === "accepted" && (
                <i className="material-icons text-success" style={{ fontSize: '20px' }}>check_circle</i>
              )}
              {(meetsApprovalRequirements && user?.request_status != "accepted") && <span className="text-success font-weight-bold">Wait for Admin Approval</span>}
            </div>
          )}
        </div>
        <div className='d-flex gap-3 align-items-center'>
          {(user?.role === "affiliate" && !meetsApprovalRequirements && missingRequirements.length > 0 && user?.request_status != "accepted") && (
            <button className="btn btn-warning profiles" onClick={handleApprovalPromptShow}>
              <i className="material-icons prob" title="Requirements">info</i>
              Approval Requirements
            </button>
          )}
          {(Id == user?.id) && (['affiliate', 'brand', 'admin', 'white_lable'].includes(user?.activeUser?.role) || ['affiliate', 'brand', 'admin', 'white_lable'].includes(roles)) && <Link href="/profile/edit" className="btn btn-primary profiles">
            <i className="material-icons prob" title="Edit Profile">mode_edit_outline</i>
            Edit Profile
          </Link>}
        </div>
      </div>

      <div className="row align-items-center">
        <div className="col-12 col-sm-12 col-md-12">
          <div className="row">
            <div className="col-12 col-sm-6 col-md-6 col-lg-6">
              <div className='inputFlexs width400'>
                <label>{data?.activeUser?.sub_domain ? 'Sub Domain:' : 'Username:'}</label>
                <div>
                  <p className="profile_data profile-page-pl-none">
                    {data?.activeUser?.sub_domain || (data && methodModel.capitalizeFirstLetter(data?.activeUser?.userName))}
                  </p>
                </div>
              </div>
            </div>
            <div className="col-12 col-sm-6 col-md-6 col-lg-6">
              <div className='inputFlexs width400'>
                <label>Name:</label>
                <div>
                  <p className="profile_data profile-page-pl-none">{data && methodModel.capitalizeFirstLetter(data?.activeUser?.fullName)}</p>
                </div>
              </div>
            </div>
            <div className="col-12 col-sm-6 col-md-6 col-lg-6">
              <div className='inputFlexs width400'>
                <label>Email:</label>
                <div>
                  <p className="profile_data profile-page-pl-none">{data && data?.activeUser?.email}</p>
                </div>
              </div>
            </div>


            {data?.activeUser?.address &&
              <div className="col-12 col-sm-12 col-md-12 col-lg-12">
                <div className='inputFlexs width400'>
                  <label>Address:</label>
                  <p className="profile_data">{data && data?.activeUser?.address}</p>
                </div>
              </div>}

            {data?.activeUser?.timezone &&
              <div className="col-12 col-sm-6 col-md-6 col-lg-6">
                <div className='inputFlexs width400'>
                  <label>Timezone:</label>
                  <p className="profile_data">{data && data?.activeUser?.timezone}</p>
                </div>
              </div>}

            {data?.currencies && data.currencies.length > 0 &&
              <div className="col-12 col-sm-6 col-md-6 col-lg-6">
                <div className='inputFlexs width400'>
                  <label>Currency:</label>
                  <p className="profile_data">{data && data.currencies.join(', ')}</p>
                </div>
              </div>}

            {data?.propertyType && data.propertyType.length > 0 &&
              <div className="col-12 col-sm-6 col-md-6 col-lg-6">
                <div className='inputFlexs width400'>
                  <label>Property Type:</label>
                  <p className="profile_data">{data && data.propertyType?.map((item: any) => { return item?.name })?.join(",")}</p>
                </div>
              </div>}

            {data?.activeUser?.role &&
              <div className="col-12 col-sm-6 col-md-6 col-lg-6">
                <div className='inputFlexs width400'>
                  <label>Role:</label>
                  <p className="profile_data">{data && methodModel.capitalizeFirstLetter(data?.activeUser?.role)}</p>
                </div>
              </div>}

            {(data?.payout_amount && user?.role == "affiliate") &&
              <div className="col-12 col-sm-6 col-md-6 col-lg-6">
                <div className='inputFlexs width400'>
                  <label>Payout Amount:</label>
                  <p className="profile_data">{data && data?.payout_amount}</p>
                </div>
              </div>}

            {data?.all_category && data.all_category.length > 0 &&
              <div className="col-12 col-sm-6 col-md-6 col-lg-6">
                <div className='inputFlexs width400'>
                  <label>Category:</label>
                  <p className="profile_data">{data && data.all_category?.map((item: any) => { return item?.name })?.join(",")}</p>
                </div>
              </div>}

            {data?.all_sub_category && data.all_sub_category.length > 0 &&
              <div className="col-12 col-sm-6 col-md-6 col-lg-6">
                <div className='inputFlexs width400'>
                  <label>Sub-Category:</label>
                  <p className="profile_data">{data && data.all_sub_category?.map((item: any) => { return item?.name })?.join(",")}</p>
                </div>
              </div>}

            {data?.all_sub_child_category && data.all_sub_child_category.length > 0 &&
              <div className="col-12 col-sm-6 col-md-6 col-lg-6">
                <div className='inputFlexs width400'>
                  <label>Sub Child Category:</label>
                  <p className="profile_data">{data && data.all_sub_child_category?.map((item: any) => { return item?.name })?.join(",")}</p>
                </div>
              </div>}



            {data?.activeUser?.phone &&
              <div className="col-12 col-sm-6 col-md-6 col-lg-6">
                <div className='inputFlexs width400'>
                  <label>Phone:</label>
                  <p className="profile_data">
                    {(() => {
                      const raw = String(data?.activeUser?.phone || "").trim();
                      const dial = String(data?.activeUser?.dialCode || "").trim();
                      const flagMap: Record<string, string> = {
                        "+1": "🇺🇸",
                        "+44": "🇬🇧",
                        "+91": "🇮🇳",
                        "+33": "🇫🇷",
                        "+34": "🇪🇸",
                        "+49": "🇩🇪",
                        "+61": "🇦🇺",
                        "+971": "🇦🇪",
                      };
                      const matchedCode = Object.keys(flagMap)
                        .sort((a, b) => b.length - a.length)
                        .find(
                          (c) =>
                            raw.startsWith(c) ||
                            (!raw.startsWith("+") &&
                              raw.length > 10 &&
                              raw.startsWith(c.slice(1)))
                        );
                      const code = dial || matchedCode || "";
                      const flag = flagMap[code] || "🌐";
                      const digits = raw.replace(/\D/g, "");
                      const codeDigits = code.replace(/\D/g, "");
                      const rest =
                        codeDigits && digits.startsWith(codeDigits) && digits.length > codeDigits.length
                          ? digits.slice(codeDigits.length)
                          : digits;
                      const formatted =
                        code === "+1" && rest.length === 10
                          ? `+1 (${rest.slice(0, 3)}) ${rest.slice(3, 6)}-${rest.slice(6)}`
                          : code && rest
                            ? `${code} ${rest}`
                            : raw;
                      return `${flag} ${formatted}`;
                    })()}
                  </p>
                </div>
              </div>}
          </div>
        </div>
      </div>
    </div>
  );

  // Accounts Tab Content
  const paymentMethodType =
    data?.paymentMethodType || data?.activeUser?.paymentMethodType || '';
  const allowBank =
    paymentMethodType === 'bank_transfer' || paymentMethodType === 'both';
  const allowPaypal =
    paymentMethodType === 'paypal' || paymentMethodType === 'both';

  const savedBankDetails =
    data?.bank_details || data?.activeUser?.bank_details || null;
  const savedPaypalDetails =
    data?.paypal_details || data?.activeUser?.paypal_details || null;
  const hasSavedBankDetails = Boolean(
    savedBankDetails?.account_number || savedBankDetails?.bank_name
  );
  const hasSavedPaypalDetails = Boolean(savedPaypalDetails?.paypal_email);

  const openPaymentAccountModal = () => {
    setBankDetailsForm({
      account_holder_name: savedBankDetails?.account_holder_name || '',
      bank_name: savedBankDetails?.bank_name || '',
      account_number: savedBankDetails?.account_number || '',
      ifsc_code: savedBankDetails?.ifsc_code || '',
      swift_bic_code: savedBankDetails?.swift_bic_code || '',
      branch_name: savedBankDetails?.branch_name || '',
    });
    setPaypalDetailsForm({
      paypal_email: savedPaypalDetails?.paypal_email || '',
    });
    setShowPaymentModal(true);
  };

  const handleSavePaymentAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    const methods: string[] = [];
    const hasBankInput = Boolean(
      bankDetailsForm.account_holder_name.trim() ||
      bankDetailsForm.bank_name.trim() ||
      bankDetailsForm.account_number.trim()
    );
    const hasPaypalInput = Boolean(paypalDetailsForm.paypal_email.trim());

    if (allowBank && hasBankInput) methods.push('bank_transfer');
    if (allowPaypal && hasPaypalInput) methods.push('paypal');

    if (methods.length === 0) {
      toast.error('Please fill in at least one enabled payment method.');
      return;
    }

    setIsSavingPayment(true);
    loader(true);
    try {
      const payload: any = {
        id: data?.id || user?.id || user?._id,
        affiliate_payment_method: methods,
      };
      if (allowBank && hasBankInput) {
        payload.bank_details = bankDetailsForm;
      }
      if (allowPaypal && hasPaypalInput) {
        payload.paypal_details = paypalDetailsForm;
      }

      const res: any = await ApiClient.put('edit/profile', payload);
      if (res?.success) {
        toast.success(res?.message || 'Payment account details saved successfully');
        setShowPaymentModal(false);
        gallaryData(Id || user?.id || user?._id);
      } else {
        toast.error(res?.message || 'Failed to save payment account details');
      }
    } catch {
      toast.error('An error occurred while saving payment details');
    } finally {
      setIsSavingPayment(false);
      loader(false);
    }
  };

  const renderAccountsTab = () => (
    <div className='card p-3 rounded-3 mb-4 inner-card-two mt-3'>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 basic_info">
        <div className='main_title_head'>
          <h3 className=''>Accounts</h3>
        </div>
        <div className='d-flex gap-3 align-items-center'>
          {(Id == user?.id) && (user?.activeUser?.role == "affiliate" || user?.activeUser?.role == "brand" || roles == 'affiliate' || roles == 'brand') && (
            (allowBank || allowPaypal) ? (
              <button onClick={openPaymentAccountModal} className="btn btn-primary profiles">
                <i className="material-icons prob" title={hasSavedBankDetails || hasSavedPaypalDetails ? "Edit Account" : "Add Account"}>
                  {hasSavedBankDetails || hasSavedPaypalDetails ? 'mode_edit_outline' : 'add_circle_outline'}
                </i>
                {hasSavedBankDetails || hasSavedPaypalDetails ? 'Edit Account' : 'Add Account'}
              </button>
            ) : (
              !bankData?.bank_name && (
                <button onClick={() => setShowCountryModal(true)} className="btn btn-primary profiles">
                  <i className="material-icons prob" title="Add Account">add_circle_outline</i>
                  Add Account
                </button>
              )
            )
          )}
        </div>
      </div>

      {allowBank && hasSavedBankDetails && (
        <div className="bank-details-container mb-3">
          <h2 className="bank-details-header">Bank Transfer Details</h2>
          <div className="bank-details-row">
            <span className="bank-details-label">Account Holder Name:</span>
            <span className="bank-details-value">{savedBankDetails.account_holder_name || '--'}</span>
          </div>
          <div className="bank-details-row">
            <span className="bank-details-label">Bank Name:</span>
            <span className="bank-details-value">{savedBankDetails.bank_name || '--'}</span>
          </div>
          <div className="bank-details-row">
            <span className="bank-details-label">Account Number:</span>
            <span className="bank-details-value">{savedBankDetails.account_number || '--'}</span>
          </div>
          <div className="bank-details-row">
            <span className="bank-details-label">IFSC Code:</span>
            <span className="bank-details-value">{savedBankDetails.ifsc_code || '--'}</span>
          </div>
          <div className="bank-details-row">
            <span className="bank-details-label">SWIFT / BIC Code:</span>
            <span className="bank-details-value">{savedBankDetails.swift_bic_code || '--'}</span>
          </div>
          <div className="bank-details-row">
            <span className="bank-details-label">Branch Name:</span>
            <span className="bank-details-value">{savedBankDetails.branch_name || '--'}</span>
          </div>
        </div>
      )}

      {allowPaypal && hasSavedPaypalDetails && (
        <div className="bank-details-container mb-3">
          <h2 className="bank-details-header">PayPal Details</h2>
          <div className="bank-details-row">
            <span className="bank-details-label">PayPal Email:</span>
            <span className="bank-details-value">{savedPaypalDetails.paypal_email}</span>
          </div>
        </div>
      )}

      {bankData?.bank_name && <div className="bank-details-container">
        <h2 className="bank-details-header">Bank Details</h2>
        <div className="bank-details-row">
          <span className="bank-details-label">Bank Name:</span>
          <span className="bank-details-value">{bankData.bank_name}</span>
        </div>
        <div className="bank-details-row">
          <span className="bank-details-label">Account Holder:</span>
          <span className="bank-details-value">{bankData.accountHolderName || 'N/A'}</span>
        </div>
        <div className="bank-details-row">
          <span className="bank-details-label">Account Status:</span>
          <span className="bank-details-value">{bankData.accountStatus}</span>
        </div>
        <div className="bank-details-row">
          <span className="bank-details-label">Account Number:</span>
          <span className="bank-details-value">XXXX-XXXX-{bankData.bankAccountNumber}</span>
        </div>
        <div className="bank-details-row">
          <span className="bank-details-label">Routing Number:</span>
          <span className="bank-details-value">{bankData.routingNumber}</span>
        </div>
        <div className="bank-details-row">
          <span className="bank-details-label">Country:</span>
          <span className="bank-details-value">{bankData.country}</span>
        </div>
        <div className="bank-details-row">
          <span className="bank-details-label">Currency:</span>
          <span className="bank-details-value">{bankData.currency}</span>
        </div>
        <div className="bank-details-row">
          <span className="bank-details-label">Transfer Status:</span>
          <span className="bank-details-value">{bankData.transfer === 'inactive' ? 'Inactive' : 'Active'}</span>
        </div>
        <button
          className="delete-button"
          onClick={() => handleDelete(bankData.id)}
        >
          Delete
        </button>
      </div>}

      {!bankData?.bank_name && !hasSavedBankDetails && !hasSavedPaypalDetails && (
        <div className="py-3 text-center">No Account Found</div>
      )}
    </div>
  );

  const renderBrandTab = () => (
    <div className='card p-3 rounded-3 mb-4 inner-card-two mt-3'>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 basic_info">
        <div className='main_title_head'>
          <h3 className=''>Brand Management</h3>
        </div>
      </div>

      <div className="row">
        <div className="col-12">
          <div className="affiliate-link-section p-4 bg-light rounded">
            <h5 className="mb-3 text-primary">Affiliate Program Invitation</h5>
            <p className="text-muted mb-3">
              Invite affiliates to join your program by sharing the link below. When affiliates sign up using this link, they will be automatically associated with your brand.
            </p>

            <div className="d-flex align-items-center gap-2 mb-3">
              <input
                type="text"
                className="form-control form-control-lg"
                value={affiliateLink || generateAffiliateLink()}
                readOnly
              />
              <button
                className="btn btn-primary btn-lg"
                onClick={copyAffiliateLink}
              >
                <i className="material-icons me-2">content_copy</i>
              </button>
            </div>

            <div className="d-flex gap-2 flex-wrap">
              <button
                className="btn btn-outline-primary"
                onClick={() => {
                  const subject = "Join My Affiliate Program";
                  const body = `Hi! I'd like to invite you to join my affiliate program. Use this link to sign up: ${affiliateLink || generateAffiliateLink()}`;
                  window.open(`mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
                }}
              >
                <i className="material-icons me-2">email</i>
                Email Link
              </button>
              <button
                className="btn btn-outline-primary"
                onClick={() => {
                  if (navigator.share) {
                    navigator.share({
                      title: 'Join My Affiliate Program',
                      text: 'Join my affiliate program and start earning commissions!',
                      url: affiliateLink || generateAffiliateLink(),
                    });
                  } else {
                    copyAffiliateLink();
                  }
                }}
              >
                <i className="material-icons me-2">share</i>
                Share
              </button>
              <button
                className="btn btn-outline-primary"
                onClick={() => {
                  const link = affiliateLink || generateAffiliateLink();
                  window.open(link, '_blank');
                }}
              >
                <i className="material-icons me-2">open_in_new</i>
                Preview
              </button>
            </div>

            <div className="mt-4 p-3 bg-white rounded border">
              <h6 className="mb-2">How it works:</h6>
              <ul className="list-unstyled mb-0">
                <li className="mb-1">• Share the link with potential affiliates</li>
                <li className="mb-1">• They'll be directed to the signup page</li>
                <li className="mb-1">• Their account will be automatically linked to your brand</li>
                <li className="mb-1">• You can manage all your affiliates from your dashboard</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <Layout handleKeyPress={undefined} setFilter={undefined} reset={undefined} filter={undefined} name={"Profile"} filters={undefined}>
      <div className="pprofile1 edit-profile-page">
        <div className='mx-5'>
          <div className='row'>
            <div className="col-12 col-sm-12 col-md-12 col-lg-12 px-0">
              <div className="form-row justify-content-end">
                <div className="col-12 col-sm-12 col-md-12 col-lg-4">
                  <div className="box_div mb-3">
                    <div className="user-profile_scroller">
                      {assosiateUserData.map((itm: any) => (
                        <div key={itm.user_id}>
                          <label className="custom-radio m-0 mb-3 d-flex gap-2 align-items-center users_detialsbx" onClick={() => { handleSwitchUser(itm?.user_id); setRoles(itm?.role); setSwitchUser(itm) }}>
                            <div>
                              <input type="radio" className='profile_radio' name="radio-option" checked={itm?.user_id == Id} />
                              <span className="radio-btn"></span>
                            </div>
                            <img src={methodModel.userImg(data && data?.image)} className="profileUsers object-fit-cover" />
                            <div>
                              <p className='users_names'> {itm?.firstName} {itm?.lastName}</p>
                              <p className='users_emails'>{itm?.email}</p>
                            </div>
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className='col-12 col-sm-12 col-md-12 col-lg-8'>
                  {data?.activeUser?.id == Id ? (
                    <>
                      {/* Tabs Navigation */}
                      <div className="mb-3">
                        <Tabs
                          activeKey={activeTab}
                          onSelect={(k) => setActiveTab(k || 'basic-info')}
                          className="profile-tabs"
                          id="profile-tabs"
                        >
                          <Tab eventKey="basic-info" title="Basic Information">
                            {renderBasicInfoTab()}
                          </Tab>

                          {/* Brand Management Tab - Only for brand users */}
                          {/* {isBrandUser() && (
                            <Tab eventKey="brand-management" title="Brand Management">
                              {renderBrandTab()}
                            </Tab>
                          )} */}

                          {user?.role == "affiliate" && (
                            <Tab eventKey="accounts" title="Accounts">
                              {renderAccountsTab()}
                            </Tab>
                          )}
                        </Tabs>
                      </div>
                    </>
                  ) : (
                    <div className='card p-3 rounded-3'>
                      <div className="d-flex justify-content-between align-items-center flex-wrap basic_info">
                        <div className='main_title_head'>
                          <h3 className=''>Basic Information</h3>
                        </div>
                        <div className='d-flex gap-3 align-items-center'>
                          {(Id == user?.id) && (['affiliate', 'brand', 'admin', 'white_lable'].includes(user?.activeUser?.role) || ['affiliate', 'brand', 'admin', 'white_lable'].includes(roles)) && <Link href="/profile/edit" className="btn btn-primary profiles">
                            <i className="material-icons prob" title="Edit Profile">mode_edit_outline</i>
                            Edit Profile
                          </Link>}
                          {(user?.role == "brand" || user?.role == "affiliate") && <button className="btn btn-primary profiles" onClick={handleShow}>
                            See Activity Logs
                          </button>}
                        </div>
                      </div>
                      <div className="row align-items-center">
                        <div className="col-12 col-sm-12 col-md-12">
                          <div className="row">
                            <div className="col-12 col-sm-6 col-md-6 col-lg-6">
                              <div className='inputFlexs width400'>
                                <label>{data?.sub_domain ? 'Sub Domain:' : 'Username:'}</label>
                                <div>
                                  <p className="profile_data profile-page-pl-none">
                                    {data?.sub_domain || (data && methodModel.capitalizeFirstLetter(data?.userName))}
                                  </p>
                                </div>
                              </div>
                            </div>
                            <div className="col-12 col-sm-6 col-md-6 col-lg-6">
                              <div className='inputFlexs width400'>
                                <label>Name:</label>
                                <div>
                                  <p className="profile_data">{switchUser && methodModel.capitalizeFirstLetter(switchUser?.firstName)}</p>
                                </div>
                              </div>
                            </div>
                            <div className="col-12 col-sm-6 col-md-6 col-lg-6">
                              <div className='inputFlexs width400'>
                                <label>Email:</label>
                                <div>
                                  <p className="profile_data">{switchUser && switchUser?.email}</p>
                                </div>
                              </div>
                            </div>
                            <div className="col-12 col-sm-12 col-md-12 col-lg-12">
                              <div className='inputFlexs width400'>
                                <label>Role:</label>
                                <p className="profile_data">{switchUser && switchUser?.role}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Activity Log Modal */}
              <Modal show={show} onHide={handleClose} className="shadowboxmodal activity_modals">
                <Modal.Header className='align-items-center' closeButton>
                  <h5 className='modal-title'>Activity Logs</h5>
                </Modal.Header>
                <Modal.Body>
                  {ActivityData?.length > 0 && (
                    <div>
                      <CompareTable data={ActivityData} />
                    </div>
                  )}
                  {ActivityData?.length == 0 && <div className='d-flex justify-content-center align-items-center height_fix'> <img src="/assets/img/no-data.jpg" className='n-databx' alt="" /> </div>}
                </Modal.Body>
              </Modal>

              {/* Country Selection Modal */}
              <Modal show={showCountryModal} onHide={() => setShowCountryModal(false)} centered>
                <Modal.Header closeButton>
                  <Modal.Title>Select Country for Account</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                  <p className="text-muted mb-3">Please select the country where you want to create your account:</p>

                  <div className="d-flex flex-column gap-3">
                    <label className="country-option d-flex align-items-center gap-3 p-4 border rounded cursor-pointer">
                      <input
                        type="radio"
                        name="country"
                        value="US"
                        checked={selectedCountry === 'US'}
                        onChange={(e) => setSelectedCountry(e.target.value)}
                        className="form-check-input"
                      />
                      <div className="d-flex align-items-center gap-2">
                        <span className="flag-icon">🇺🇸</span>
                        <span className="fw-bold">United States</span>
                        <span className="text-muted">(USD)</span>
                      </div>
                    </label>

                    <label className="country-option d-flex align-items-center gap-3 p-4 border rounded cursor-pointer">
                      <input
                        type="radio"
                        name="country"
                        value="CA"
                        checked={selectedCountry === 'CA'}
                        onChange={(e) => setSelectedCountry(e.target.value)}
                        className="form-check-input"
                      />
                      <div className="d-flex align-items-center gap-2">
                        <span className="flag-icon">🇨🇦</span>
                        <span className="fw-bold">Canada</span>
                        <span className="text-muted">(CAD)</span>
                      </div>
                    </label>

                    <label className="country-option d-flex align-items-center gap-3 p-4 border rounded cursor-pointer">
                      <input
                        type="radio"
                        name="country"
                        value="GB"
                        checked={selectedCountry === 'GB'}
                        onChange={(e) => setSelectedCountry(e.target.value)}
                        className="form-check-input"
                      />
                      <div className="d-flex align-items-center gap-2">
                        <span className="flag-icon">🇬🇧</span>
                        <span className="fw-bold">United Kingdom</span>
                        <span className="text-muted">(GBP)</span>
                      </div>
                    </label>

                    <label className="country-option d-flex align-items-center gap-3 p-4 border rounded cursor-pointer">
                      <input
                        type="radio"
                        name="country"
                        value="AU"
                        checked={selectedCountry === 'AU'}
                        onChange={(e) => setSelectedCountry(e.target.value)}
                        className="form-check-input"
                      />
                      <div className="d-flex align-items-center gap-2">
                        <span className="flag-icon">🇦🇺</span>
                        <span className="fw-bold">Australia</span>
                        <span className="text-muted">(AUD)</span>
                      </div>
                    </label>

                    <label className="country-option d-flex align-items-center gap-3 p-4 border rounded cursor-pointer">
                      <input
                        type="radio"
                        name="country"
                        value="DE"
                        checked={selectedCountry === 'DE'}
                        onChange={(e) => setSelectedCountry(e.target.value)}
                        className="form-check-input"
                      />
                      <div className="d-flex align-items-center gap-2">
                        <span className="flag-icon">🇩🇪</span>
                        <span className="fw-bold">Germany</span>
                        <span className="text-muted">(EUR)</span>
                      </div>
                    </label>

                    <label className="country-option d-flex align-items-center gap-3 p-4 border rounded cursor-pointer">
                      <input
                        type="radio"
                        name="country"
                        value="FR"
                        checked={selectedCountry === 'FR'}
                        onChange={(e) => setSelectedCountry(e.target.value)}
                        className="form-check-input"
                      />
                      <div className="d-flex align-items-center gap-2">
                        <span className="flag-icon">🇫🇷</span>
                        <span className="fw-bold">France</span>
                        <span className="text-muted">(EUR)</span>
                      </div>
                    </label>
                  </div>

                  {isLoading && (
                    <div className="text-center mt-3">
                      <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                      </div>
                    </div>
                  )}
                </Modal.Body>
                <Modal.Footer>
                  <button
                    className="btn btn-secondary"
                    onClick={() => setShowCountryModal(false)}
                  >
                    Cancel
                  </button>
                  <button
                    className="btn btn-primary"
                    onClick={handleAddAccountWithCountry}
                    disabled={!selectedCountry || isLoading}
                  >
                    {isLoading ? 'Processing...' : 'Continue'}
                  </button>
                </Modal.Footer>
              </Modal>

              {showApprovalPrompt && <ApprovalRequirementsModal
                show={showApprovalPrompt}
                onHide={handleApprovalPromptClose}
                missingRequirements={missingRequirements}
                onEditProfile={() => history.push('/profile/edit')}
              />}

              <Modal show={showPaymentModal} onHide={() => setShowPaymentModal(false)} centered size="lg">
                <Modal.Header closeButton>
                  <Modal.Title>Payment Account Details</Modal.Title>
                </Modal.Header>
                <Form onSubmit={handleSavePaymentAccount}>
                  <Modal.Body>
                    {allowBank && (
                      <div className="mb-4">
                        <h6 className="fw-bold mb-3">Bank Transfer Details</h6>
                        <div className="row g-3">
                          <div className="col-md-6">
                            <Form.Label>Account Holder Name</Form.Label>
                            <Form.Control
                              type="text"
                              value={bankDetailsForm.account_holder_name}
                              onChange={(e) => setBankDetailsForm({ ...bankDetailsForm, account_holder_name: e.target.value })}
                              placeholder="e.g. Shivam Rana"
                            />
                          </div>
                          <div className="col-md-6">
                            <Form.Label>Bank Name</Form.Label>
                            <Form.Control
                              type="text"
                              value={bankDetailsForm.bank_name}
                              onChange={(e) => setBankDetailsForm({ ...bankDetailsForm, bank_name: e.target.value })}
                              placeholder="e.g. HDFC Bank"
                            />
                          </div>
                          <div className="col-md-6">
                            <Form.Label>Account Number</Form.Label>
                            <Form.Control
                              type="text"
                              value={bankDetailsForm.account_number}
                              onChange={(e) => setBankDetailsForm({ ...bankDetailsForm, account_number: e.target.value })}
                              placeholder="e.g. 1234567890"
                            />
                          </div>
                          <div className="col-md-6">
                            <Form.Label>IFSC Code</Form.Label>
                            <Form.Control
                              type="text"
                              value={bankDetailsForm.ifsc_code}
                              onChange={(e) => setBankDetailsForm({ ...bankDetailsForm, ifsc_code: e.target.value })}
                              placeholder="e.g. HDFC0001234"
                            />
                          </div>
                          <div className="col-md-6">
                            <Form.Label>SWIFT / BIC Code</Form.Label>
                            <Form.Control
                              type="text"
                              value={bankDetailsForm.swift_bic_code}
                              onChange={(e) => setBankDetailsForm({ ...bankDetailsForm, swift_bic_code: e.target.value })}
                              placeholder="e.g. HDFCINBB"
                            />
                          </div>
                          <div className="col-md-6">
                            <Form.Label>Branch Name</Form.Label>
                            <Form.Control
                              type="text"
                              value={bankDetailsForm.branch_name}
                              onChange={(e) => setBankDetailsForm({ ...bankDetailsForm, branch_name: e.target.value })}
                              placeholder="e.g. Mohali"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {allowPaypal && (
                      <div>
                        <h6 className="fw-bold mb-3">PayPal Details</h6>
                        <Form.Group>
                          <Form.Label>PayPal Email</Form.Label>
                          <Form.Control
                            type="email"
                            value={paypalDetailsForm.paypal_email}
                            onChange={(e) => setPaypalDetailsForm({ ...paypalDetailsForm, paypal_email: e.target.value })}
                            placeholder="e.g. shivam@yopmail.com"
                          />
                        </Form.Group>
                      </div>
                    )}
                  </Modal.Body>
                  <Modal.Footer>
                    {/* <Button variant="secondary" onClick={() => setShowPaymentModal(false)} disabled={isSavingPayment}>
                      Cancel
                    </Button> */}
                    <Button variant="primary" type="submit" disabled={isSavingPayment}>
                      {isSavingPayment ? 'Saving...' : 'Save Account Details'}
                    </Button>
                  </Modal.Footer>
                </Form>
              </Modal>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Profile;