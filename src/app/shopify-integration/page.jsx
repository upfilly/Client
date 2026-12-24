"use client";

import React, { useEffect, useState } from "react";
import Layout from "@/app/components/global/layout";
import ApiClient from "@/methods/api/apiClient";
import { toast } from "react-toastify";
import { useSearchParams } from "next/navigation";

export default function ShopifyIntegrationPage() {
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [togglingTracking, setTogglingTracking] = useState(false);
  const [connected, setConnected] = useState(false);
  const [store, setStore] = useState(null);
  const [syncStatus, setSyncStatus] = useState(null);
  const [trackingStatus, setTrackingStatus] = useState(null);
  const [shopDomain, setShopDomain] = useState("");

  const fetchAll = () => {
    setLoading(true);
    Promise.allSettled([
      ApiClient.get("api/shopify/status"),
      ApiClient.get("api/shopify/sync-status"),
      ApiClient.get("api/shopify/tracking/status"),
    ])
      .then(([statusRes, syncRes, trackingRes]) => {
        if (statusRes.status === "fulfilled" && statusRes.value?.success) {
          setConnected(Boolean(statusRes.value?.data?.connected));
          setStore(statusRes.value?.data?.store || null);
        }
        if (syncRes.status === "fulfilled" && syncRes.value?.success) {
          setSyncStatus(syncRes.value?.data || null);
        }
        if (trackingRes.status === "fulfilled" && trackingRes.value?.success) {
          setTrackingStatus(trackingRes.value?.data || null);
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const shopifyStatus = searchParams.get("shopify_status");
    const returnedShop = searchParams.get("shop_domain");
    if (shopifyStatus === "connected") {
      toast.success(
        returnedShop
          ? `Shopify store ${returnedShop} connected successfully.`
          : "Shopify store connected successfully."
      );
    }
    fetchAll();
  }, [searchParams]);

  const handleConnect = (e) => {
    e.preventDefault();
    let normalized = shopDomain
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, "")
      .replace(/\/+$/, "");
    if (!normalized) {
      toast.error(
        "Please enter your Shopify store domain (e.g. my-store.myshopify.com)"
      );
      return;
    }
    if (!normalized.includes(".")) {
      normalized = `${normalized}.myshopify.com`;
    }

    setSubmitting(true);
    const returnUrl = `${window.location.origin}/shopify-integration`;
    ApiClient.post("api/shopify/connect", {
      shop: normalized,
      return_url: returnUrl,
      reconnect: connected,
    })
      .then((res) => {
        if (res?.success && res?.data?.authorization_url) {
          window.location.href = res.data.authorization_url;
        } else {
          toast.error(res?.message || "Failed to initiate Shopify connection.");
          setSubmitting(false);
        }
      })
      .catch(() => {
        toast.error("Failed to initiate Shopify connection.");
        setSubmitting(false);
      });
  };

  const handleDisconnect = () => {
    setSubmitting(true);
    ApiClient.delete("api/shopify/disconnect")
      .then((res) => {
        if (res?.success) {
          toast.success(res?.message || "Shopify store disconnected.");
          setConnected(false);
          setStore(null);
          setSyncStatus(null);
          setTrackingStatus(null);
        } else {
          toast.error(res?.message || "Failed to disconnect Shopify store.");
        }
      })
      .catch(() => {
        toast.error("Failed to disconnect Shopify store.");
      })
      .finally(() => setSubmitting(false));
  };

  const handleSyncProducts = () => {
    setSyncing(true);
    ApiClient.post("api/shopify/sync/products", { limit: 50, max_pages: 20 })
      .then((res) => {
        if (res?.success) {
          toast.success(res?.message || "Shopify products synced successfully.");
          fetchAll();
        } else {
          toast.error(res?.message || "Product synchronization failed.");
        }
      })
      .catch(() => {
        toast.error("Product synchronization failed.");
      })
      .finally(() => setSyncing(false));
  };

  const handleToggleTracking = () => {
    const nextEnabled = !Boolean(trackingStatus?.tracking_enabled);
    setTogglingTracking(true);
    ApiClient.put("api/shopify/tracking/settings", {
      tracking_enabled: nextEnabled,
    })
      .then((res) => {
        if (res?.success) {
          toast.success(
            `Shopify tracking ${nextEnabled ? "enabled" : "disabled"}.`
          );
          setTrackingStatus((prev) => ({
            ...(prev || {}),
            tracking_enabled: nextEnabled,
          }));
        } else {
          toast.error(res?.message || "Failed to update tracking settings.");
        }
      })
      .catch(() => {
        toast.error("Failed to update tracking settings.");
      })
      .finally(() => setTogglingTracking(false));
  };

  return (
    <Layout
      handleKeyPress={() => {}}
      setFilter={() => {}}
      reset={() => {}}
      filter={{}}
      name="Shopify Integration"
      filters={{}}
    >
      <div className="container-fluid py-4">
        <div className="card shadow-sm border-0">
          <div className="card-header bg-white border-bottom py-3 d-flex justify-content-between align-items-center">
            <h4 className="mb-0">Shopify Store Integration</h4>
            {!loading && (
              <span
                className={`badge ${
                  connected ? "bg-success" : "bg-secondary"
                }`}
              >
                {connected ? "Connected" : "Not Connected"}
              </span>
            )}
          </div>

          <div className="card-body p-4">
            {loading ? (
              <p className="text-muted mb-0">
                Loading Shopify connection status...
              </p>
            ) : connected && store ? (
              <div>
                <div className="row g-3 mb-4">
                  <div className="col-md-4">
                    <label className="text-muted small d-block">Store Name</label>
                    <div className="fw-semibold">{store.shop_name || "--"}</div>
                  </div>
                  <div className="col-md-4">
                    <label className="text-muted small d-block">Shop Domain</label>
                    <div className="fw-semibold">{store.shop_domain || "--"}</div>
                  </div>
                  <div className="col-md-4">
                    <label className="text-muted small d-block">
                      Connection Date
                    </label>
                    <div className="fw-semibold">
                      {store.connected_at
                        ? new Date(store.connected_at).toLocaleString()
                        : "--"}
                    </div>
                  </div>
                  <div className="col-md-4">
                    <label className="text-muted small d-block">
                      Last Product Sync
                    </label>
                    <div className="fw-semibold">
                      {store.last_synced_at || syncStatus?.last_synced_at
                        ? new Date(
                            store.last_synced_at || syncStatus?.last_synced_at
                          ).toLocaleString()
                        : "Never"}
                    </div>
                  </div>
                  <div className="col-md-4">
                    <label className="text-muted small d-block">
                      Product Sync Status
                    </label>
                    <div className="fw-semibold text-capitalize">
                      {syncStatus?.status || syncStatus?.sync_status || "Idle"}
                    </div>
                  </div>
                  <div className="col-md-4">
                    <label className="text-muted small d-block">
                      Tracking Integration
                    </label>
                    <div className="d-flex align-items-center gap-2">
                      <span
                        className={`badge ${
                          trackingStatus?.tracking_enabled
                            ? "bg-success"
                            : "bg-secondary"
                        }`}
                      >
                        {trackingStatus?.tracking_enabled
                          ? "Enabled"
                          : "Disabled"}
                      </span>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-primary"
                        disabled={togglingTracking}
                        onClick={handleToggleTracking}
                      >
                        {togglingTracking
                          ? "Updating..."
                          : trackingStatus?.tracking_enabled
                            ? "Disable"
                            : "Enable"}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="d-flex gap-2 flex-wrap">
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={syncing || submitting}
                    onClick={handleSyncProducts}
                  >
                    {syncing ? "Syncing Products..." : "Manual Sync Products"}
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger"
                    disabled={submitting || syncing}
                    onClick={handleDisconnect}
                  >
                    {submitting ? "Disconnecting..." : "Disconnect Store"}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleConnect} style={{ maxWidth: "520px" }}>
                <p className="text-muted">
                  Connect your existing Shopify store via OAuth 2.0 to sync
                  products, orders, and tracking.
                </p>
                <div className="mb-3">
                  <label htmlFor="shopDomain" className="form-label fw-semibold">
                    Shopify Store Domain <span className="text-danger">*</span>
                  </label>
                  <input
                    id="shopDomain"
                    type="text"
                    className="form-control"
                    placeholder="your-store.myshopify.com"
                    value={shopDomain}
                    onChange={(e) => setShopDomain(e.target.value)}
                    disabled={submitting}
                  />
                </div>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submitting}
                >
                  {submitting
                    ? "Redirecting to Shopify..."
                    : "Connect Shopify Store"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
