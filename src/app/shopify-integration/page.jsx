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
  const [connected, setConnected] = useState(false);
  const [store, setStore] = useState(null);
  const [shopDomain, setShopDomain] = useState("");

  const fetchStatus = () => {
    setLoading(true);
    ApiClient.get("api/whitelabel/shopify/status")
      .then((res) => {
        if (res?.success) {
          setConnected(Boolean(res?.data?.connected));
          setStore(res?.data?.store || null);
        }
      })
      .catch(() => {})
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
    fetchStatus();
  }, [searchParams]);

  const handleConnect = (e) => {
    e.preventDefault();
    let normalized = shopDomain.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/+$/, "");
    if (!normalized) {
      toast.error("Please enter your Shopify store domain (e.g. my-store.myshopify.com)");
      return;
    }
    if (!normalized.includes(".")) {
      normalized = `${normalized}.myshopify.com`;
    }

    setSubmitting(true);
    const returnUrl = `${window.location.origin}/shopify-integration`;
    ApiClient.post("api/whitelabel/shopify/connect", {
      shop_domain: normalized,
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
    ApiClient.delete("api/whitelabel/shopify/disconnect")
      .then((res) => {
        if (res?.success) {
          toast.success(res?.message || "Shopify store disconnected.");
          setConnected(false);
          setStore(null);
        } else {
          toast.error(res?.message || "Failed to disconnect Shopify store.");
        }
      })
      .catch(() => {
        toast.error("Failed to disconnect Shopify store.");
      })
      .finally(() => setSubmitting(false));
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
              <p className="text-muted mb-0">Loading Shopify connection status...</p>
            ) : connected && store ? (
              <div>
                <div className="row g-3 mb-4">
                  <div className="col-md-6">
                    <label className="text-muted small d-block">Store Name</label>
                    <div className="fw-semibold">{store.shop_name || "--"}</div>
                  </div>
                  <div className="col-md-6">
                    <label className="text-muted small d-block">Shop Domain</label>
                    <div className="fw-semibold">{store.shop_domain || "--"}</div>
                  </div>
                  <div className="col-md-6">
                    <label className="text-muted small d-block">Shopify Shop ID</label>
                    <div className="fw-semibold">{store.shopify_shop_id || "--"}</div>
                  </div>
                  <div className="col-md-6">
                    <label className="text-muted small d-block">Granted Scopes</label>
                    <div className="fw-semibold">
                      {Array.isArray(store.granted_scopes)
                        ? store.granted_scopes.join(", ")
                        : store.granted_scopes || "--"}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  className="btn btn-danger"
                  disabled={submitting}
                  onClick={handleDisconnect}
                >
                  {submitting ? "Disconnecting..." : "Disconnect Store"}
                </button>
              </div>
            ) : (
              <form onSubmit={handleConnect} style={{ maxWidth: "520px" }}>
                <p className="text-muted">
                  Connect your Shopify store via OAuth 2.0 to sync products and orders.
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
                  {submitting ? "Redirecting to Shopify..." : "Connect Shopify Store"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
