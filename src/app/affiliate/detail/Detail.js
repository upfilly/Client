import React, { useEffect, useState } from "react";
import Layout from "@/app/components/global/layout";
import ApiClient from "@/methods/api/apiClient";
import loader from "@/methods/loader";
import "../style.scss";
import methodModel from "@/methods/methods";
import { useParams } from "next/navigation";
import Swal from "sweetalert2";
import { toast } from "react-toastify";

const formatPaymentMethodType = (type) => {
  if (!type) return "--";
  if (type === "bank_transfer") return "Bank Transfer";
  if (type === "paypal") return "PayPal";
  if (type === "both") return "Both (Bank Transfer & PayPal)";
  return methodModel.capitalizeFirstLetter(type);
};

const formatRequestStatus = (reqStatus) => {
  if (reqStatus === "accepted") return "Accepted";
  if (reqStatus === "rejected") return "Rejected";
  if (reqStatus === "not_invited") return "Not Invited";
  return "Pending";
};

const Detail = () => {
  const { id } = useParams();
  const [data, setData] = useState();
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  const getDetail = (did) => {
    if (!did) return;
    loader(true);
    ApiClient.get(`user/detail`, { id: did })
      .then((res) => {
        if (res?.success) {
          setData(res.data);
        }
        loader(false);
      })
      .catch(() => {
        loader(false);
      });
  };

  const back = () => {
    const searchParams = window.location.search;
    window.location.href = "/affiliate" + searchParams;
  };

  useEffect(() => {
    getDetail(id);
  }, [id]);

  const handleAccountRequestStatus = async (targetStatus) => {
    const isAccept = targetStatus === "accepted";
    const defaultReason = isAccept
      ? "Account reviewed and approved"
      : "Website verification failed";

    const result = await Swal.fire({
      title: isAccept ? "Accept Affiliate" : "Reject Affiliate",
      html: `
        <p class="text-left mb-2" style="font-weight:600; font-size:14px;">Reason:</p>
        <textarea id="accountRequestReason" class="swal2-textarea w-100 m-0 p-2" placeholder="Enter reason...">${defaultReason}</textarea>
      `,
      icon: isAccept ? "question" : "warning",
      showCancelButton: true,
      confirmButtonColor: isAccept ? "#16a34a" : "#dc2626",
      cancelButtonColor: "#64748b",
      confirmButtonText: isAccept ? "Accept" : "Reject",
      preConfirm: () => {
        const input = document.getElementById("accountRequestReason");
        const reasonVal = input ? input.value.trim() : "";
        if (!isAccept && !reasonVal) {
          Swal.showValidationMessage("Please enter a reason for rejection");
          return false;
        }
        return reasonVal || defaultReason;
      },
    });

    if (!result.isConfirmed) return;

    setIsUpdatingStatus(true);
    loader(true);
    try {
      const payload = {
        id: data?.id || id,
        status: targetStatus,
        reason: result.value,
      };
      const res = await ApiClient.put("user/account-request-status", payload);
      if (res?.success) {
        toast.success(
          res?.message ||
            `Affiliate ${isAccept ? "accepted" : "rejected"} successfully`
        );
        getDetail(id);
      }
    } catch (err) {
      toast.error("An error occurred while updating affiliate status");
    } finally {
      setIsUpdatingStatus(false);
      loader(false);
    }
  };

  const renderRow = (label, value, isRawNode = false) => (
    <div className="row align-items-center mb-3 mx-auto">
      <div className="col-12 col-sm-12 col-md-3 col-lg-2">
        <div className="userdata">
          <p className="headmains">{label}:</p>
        </div>
      </div>
      <div className="col-12 col-sm-12 col-md-9 col-lg-10">
        <div className="name-dtls">
          {isRawNode ? (
            value
          ) : (
            <p className="headsubs">{value || "--"}</p>
          )}
        </div>
      </div>
    </div>
  );

  const fullName =
    data?.fullName ||
    [data?.firstName, data?.lastName].filter(Boolean).join(" ");
  const mobileDisplay =
    data?.phone ||
    (data?.mobileNo ? `${data?.dialCode || ""} ${data?.mobileNo}`.trim() : "");
  const locationParts = [data?.city, data?.state, data?.country, data?.pincode]
    .filter(Boolean)
    .join(", ");
  const websiteList = [
    ...(data?.website ? [data.website] : []),
    ...(data?.company_website && data.company_website !== data?.website
      ? [data.company_website]
      : []),
    ...(Array.isArray(data?.affiliate_website)
      ? data.affiliate_website.filter(
          (w) => w && w !== data?.website && w !== data?.company_website
        )
      : []),
  ];
  const wl = data?.whitelabel_details;
  const regAddr = data?.registered_address || wl?.registered_address;

  return (
    <Layout
      handleKeyPress={undefined}
      setFilter={undefined}
      reset={undefined}
      filter={undefined}
      name={"Affiliate"}
      filters={undefined}
    >
      <div className="sidebar-left-content">
        <div className="card">
          <div className="card-header">
            <div className="main_title_head profile-card card_header d-flex justify-content-between align-items-center flex-wrap gap-2">
              <h3 className="mb-0">
                <a onClick={back} style={{ cursor: "pointer" }}>
                  <i
                    className="fa fa-arrow-left mr-2"
                    title="Back"
                    aria-hidden="true"
                  ></i>
                </a>
                <span> Affiliate Details</span>
              </h3>

              {data && (
                <div className="d-flex align-items-center gap-2">
                  {data?.request_status === "accepted" ? (
                    <span className="badge bg-success px-3 py-2" style={{ fontSize: "13px" }}>
                      Approved
                    </span>
                  ) : data?.request_status === "rejected" ? (
                    <span className="badge bg-danger px-3 py-2" style={{ fontSize: "13px" }}>
                      Rejected
                    </span>
                  ) : (
                    <>
                      <button
                        type="button"
                        className="btn btn-success btn-sm px-3"
                        disabled={isUpdatingStatus}
                        onClick={() => handleAccountRequestStatus("accepted")}
                      >
                        Accept
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm px-3"
                        disabled={isUpdatingStatus}
                        onClick={() => handleAccountRequestStatus("rejected")}
                      >
                        Reject
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="card-body">
            <div className="row">
              {/* User Information Section */}
              <div className="col-sm-12 col-md-12 col-lg-12 col-xl-12 mb-3">
                <div className="affilate-detals">
                  <div className="billing_dtls">
                    <h6>User Information</h6>
                  </div>

                  {renderRow("Name", methodModel.capitalizeFirstLetter(fullName))}
                  {data?.sub_domain && renderRow("Sub Domain", data.sub_domain)}
                  {data?.brand_name &&
                    renderRow(
                      "Brand Name",
                      methodModel.capitalizeFirstLetter(data.brand_name)
                    )}
                  {renderRow("Email", data?.email)}
                  {renderRow("Mobile Number", mobileDisplay)}
                  {data?.gender &&
                    renderRow(
                      "Gender",
                      methodModel.capitalizeFirstLetter(data.gender)
                    )}
                  {data?.role &&
                    renderRow(
                      "Role",
                      methodModel.capitalizeFirstLetter(data.role)
                    )}
                  {renderRow(
                    "Status",
                    <span
                      className={`badge ${
                        data?.request_status === "accepted"
                          ? "bg-success"
                          : data?.request_status === "rejected"
                          ? "bg-danger"
                          : "bg-warning text-dark"
                      }`}
                    >
                      {formatRequestStatus(data?.request_status)}
                    </span>,
                    true
                  )}
                  {renderRow("Address", data?.address)}
                  {locationParts && renderRow("Location Details", locationParts)}
                  {data?.timezone && renderRow("Timezone", data.timezone)}
                  {Array.isArray(data?.currencies) &&
                    data.currencies.length > 0 &&
                    renderRow("Currencies", data.currencies.join(", "))}
                  {data?.paymentMethodType &&
                    renderRow(
                      "Payment Method",
                      formatPaymentMethodType(data.paymentMethodType)
                    )}
                  {renderRow(
                    "Company Name",
                    methodModel.capitalizeFirstLetter(data?.company_name)
                  )}
                  {renderRow(
                    "Affiliate Type",
                    methodModel.capitalizeFirstLetter(data?.affiliate_type)
                  )}
                  {renderRow(
                    "Website",
                    websiteList.length > 0 ? (
                      <div className="d-flex flex-column gap-1">
                        {websiteList.map((url, idx) => (
                          <p className="headsubs mb-0" key={idx}>
                            <a
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              {url}
                            </a>
                          </p>
                        ))}
                      </div>
                    ) : (
                      <p className="headsubs">--</p>
                    ),
                    true
                  )}
                  {renderRow(
                    "Affiliate Group",
                    methodModel.capitalizeFirstLetter(data?.affiliate_group_name)
                  )}
                  {renderRow(
                    "Description",
                    data?.description ? (
                      <div
                        className="headsubs"
                        dangerouslySetInnerHTML={{
                          __html: data.description,
                        }}
                      />
                    ) : (
                      <p className="headsubs">--</p>
                    ),
                    true
                  )}
                </div>
              </div>

              {/* Property Types Section */}
              {Array.isArray(data?.propertyType) &&
                data.propertyType.length > 0 && (
                  <div className="col-sm-12 col-md-12 col-lg-12 col-xl-12 mb-3">
                    <div className="affilate-detals">
                      <div className="billing_dtls">
                        <h6>Property Types</h6>
                      </div>
                      {data.propertyType.map((prop, idx) => (
                        <div
                          key={prop.id || idx}
                          className="row align-items-center mb-3 mx-auto"
                        >
                          <div className="col-12 col-sm-12 col-md-3 col-lg-2">
                            <div className="userdata">
                              <p className="headmains">{prop.name || prop.id}:</p>
                            </div>
                          </div>
                          <div className="col-12 col-sm-12 col-md-9 col-lg-10">
                            <div className="name-dtls">
                              <p className="headsubs mb-0">
                                {prop.username ? `${prop.username} — ` : ""}
                                {prop.url ? (
                                  <a
                                    href={prop.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                  >
                                    {prop.url}
                                  </a>
                                ) : (
                                  "--"
                                )}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              {/* White-Label / Business Details Section */}
              {(wl || regAddr) && (
                <div className="col-sm-12 col-md-12 col-lg-12 col-xl-12 mb-3">
                  <div className="affilate-detals">
                    <div className="billing_dtls">
                      <h6>Business Details</h6>
                    </div>
                    {wl?.legal_company_name &&
                      renderRow("Legal Company Name", wl.legal_company_name)}
                    {wl?.trading_name &&
                      renderRow("Trading Name", wl.trading_name)}
                    {wl?.company_registration_number &&
                      renderRow(
                        "Company Reg. No.",
                        wl.company_registration_number
                      )}
                    {wl?.vat_tax_id && renderRow("VAT / Tax ID", wl.vat_tax_id)}
                    {wl?.billing_email &&
                      renderRow("Billing Email", wl.billing_email)}
                    {wl?.industry &&
                      renderRow(
                        "Industry",
                        methodModel.capitalizeFirstLetter(wl.industry)
                      )}
                    {wl?.portal_url &&
                      renderRow(
                        "Portal URL",
                        <p className="headsubs mb-0">
                          <a
                            href={wl.portal_url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {wl.portal_url}
                          </a>
                        </p>,
                        true
                      )}
                    {wl?.plan_status &&
                      renderRow(
                        "Plan Status",
                        methodModel.capitalizeFirstLetter(wl.plan_status)
                      )}
                    {regAddr &&
                      renderRow(
                        "Registered Address",
                        [
                          regAddr.line1,
                          regAddr.line2,
                          regAddr.city,
                          regAddr.postal_code,
                          regAddr.country_code,
                        ]
                          .filter(Boolean)
                          .join(", ")
                      )}
                  </div>
                </div>
              )}

              {/* Tax Details Section */}
              {data?.tax_detail && (
                <div className="col-sm-12 col-md-12 col-lg-12 col-xl-12 mb-3">
                  <div className="affilate-detals">
                    <div className="billing_dtls">
                      <h6>Tax Detail</h6>
                    </div>

                    {renderRow("Tax Name", data?.tax_detail?.tax_name)}
                    {renderRow(
                      "Tax Classification",
                      data?.tax_detail?.tax_classification
                    )}
                    {renderRow(
                      "US Citizen",
                      data?.tax_detail?.is_us_citizen ? "Yes" : "No"
                    )}
                    {renderRow(
                      "Social Security Number",
                      data?.tax_detail?.social_security_number
                    )}
                  </div>
                </div>
              )}

              {/* Categories Section */}
              <div className="col-sm-12 col-md-12 col-lg-12 col-xl-12 mb-3">
                <div className="affilate-detals">
                  <div className="billing_dtls">
                    <h6>Categories</h6>
                  </div>

                  {/* Main Categories */}
                  {data?.all_category?.length > 0 &&
                    renderRow(
                      "Main Categories",
                      <div className="d-flex flex-wrap gap-2 overflow-auto">
                        {data.all_category.map((category) => (
                          <span
                            key={category.id}
                            className="badge bg-primary"
                          >
                            {methodModel.capitalizeFirstLetter(category.name)}
                          </span>
                        ))}
                      </div>,
                      true
                    )}

                  {/* Sub Categories */}
                  {data?.all_sub_category?.length > 0 &&
                    renderRow(
                      "Sub Categories",
                      <div className="d-flex flex-wrap gap-2">
                        {data.all_sub_category.map((subCategory) => (
                          <span
                            key={subCategory.id}
                            className="badge bg-secondary"
                          >
                            {methodModel.capitalizeFirstLetter(
                              subCategory.name
                            )}
                          </span>
                        ))}
                      </div>,
                      true
                    )}

                  {/* Sub Child Categories */}
                  {data?.all_sub_child_category?.length > 0 ? (
                    renderRow(
                      "Sub-Categories",
                      <div className="d-flex flex-wrap gap-2">
                        {data.all_sub_child_category.map((childCategory) => (
                          <span
                            key={childCategory.id}
                            className="badge bg-info text-dark"
                          >
                            {methodModel.capitalizeFirstLetter(
                              childCategory.name
                            )}
                          </span>
                        ))}
                      </div>,
                      true
                    )
                  ) : (
                    renderRow(
                      "Sub-Categories",
                      <p className="text-muted">No Sub categories available</p>,
                      true
                    )
                  )}
                </div>
              </div>
            </div>

            {/* Account Details Section */}
            <div className="col-12 mt-4">
              <div className="card">
                <div className="card-header">
                  <h6>Account Details</h6>
                </div>
                <div className="card-body">
                  {renderRow(
                    "Payment Method Type",
                    data?.paymentMethodType
                      ? data.paymentMethodType.replace(/_/g, " ")
                      : "--"
                  )}
                  {data?.paypal_details?.paypal_email &&
                    renderRow("PayPal Email", data.paypal_details.paypal_email)}
                  {data?.bank_details && (
                    <>
                      {renderRow(
                        "Account Holder Name",
                        data.bank_details.account_holder_name || "--"
                      )}
                      {renderRow("Bank Name", data.bank_details.bank_name || "--")}
                      {renderRow(
                        "Account Number",
                        data.bank_details.account_number || "--"
                      )}
                      {renderRow("IFSC Code", data.bank_details.ifsc_code || "--")}
                      {renderRow(
                        "SWIFT / BIC Code",
                        data.bank_details.swift_bic_code || "--"
                      )}
                      {renderRow(
                        "Branch Name",
                        data.bank_details.branch_name || "--"
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Detail;
