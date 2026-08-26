import { useMemo, useState } from "react";
import "./App.css";

function App() {
  // =========================================================
  // INVENTORY DATA
  // =========================================================

  const [inventory] = useState([
    {
      sku: "SKU001",
      description: "Engine Oil",
      category: "Lubricants",
      currentStock: 120,
      reorderPoint: 80,
      dailyDemand: 12,
      leadTime: 4,
      supplier: "AutoParts Ltd",
      supplierReliability: 94,
      unitCost: 650,
    },
    {
      sku: "SKU002",
      description: "Brake Pad",
      category: "Brake System",
      currentStock: 60,
      reorderPoint: 90,
      dailyDemand: 15,
      leadTime: 5,
      supplier: "AutoParts Ltd",
      supplierReliability: 88,
      unitCost: 45,
    },
    {
      sku: "SKU003",
      description: "Air Filter",
      category: "Filters",
      currentStock: 25,
      reorderPoint: 50,
      dailyDemand: 8,
      leadTime: 4,
      supplier: "FilterPro",
      supplierReliability: 91,
      unitCost: 320,
    },
    {
      sku: "SKU004",
      description: "Spark Plug",
      category: "Engine",
      currentStock: 150,
      reorderPoint: 100,
      dailyDemand: 10,
      leadTime: 7,
      supplier: "MotorWorks",
      supplierReliability: 96,
      unitCost: 180,
    },
    {
      sku: "SKU005",
      description: "Clutch Plate",
      category: "Transmission",
      currentStock: 18,
      reorderPoint: 40,
      dailyDemand: 6,
      leadTime: 8,
      supplier: "DriveTech",
      supplierReliability: 82,
      unitCost: 2800,
    },
    {
      sku: "SKU006",
      description: "Fuel Filter",
      category: "Filters",
      currentStock: 40,
      reorderPoint: 60,
      dailyDemand: 7,
      leadTime: 5,
      supplier: "FilterPro",
      supplierReliability: 91,
      unitCost: 290,
    },
    {
      sku: "SKU007",
      description: "Battery",
      category: "Electrical",
      currentStock: 30,
      reorderPoint: 35,
      dailyDemand: 5,
      leadTime: 3,
      supplier: "PowerAuto",
      supplierReliability: 87,
      unitCost: 5200,
    },
    {
      sku: "SKU008",
      description: "Wiper Blade",
      category: "Exterior",
      currentStock: 90,
      reorderPoint: 50,
      dailyDemand: 4,
      leadTime: 3,
      supplier: "AutoParts Ltd",
      supplierReliability: 94,
      unitCost: 250,
    },
  ]);

  // =========================================================
  // STATE
  // =========================================================

  const [searchTerm, setSearchTerm] = useState("");
  const [riskFilter, setRiskFilter] = useState("ALL");

  const [selectedItem, setSelectedItem] = useState(null);
  const [message, setMessage] = useState("");

  const [reorderHistory, setReorderHistory] = useState([]);

  // =========================================================
  // BUSINESS LOGIC
  // =========================================================

  const getLeadTimeDemand = (item) => {
    return item.dailyDemand * item.leadTime;
  };

  const getCoverageDays = (item) => {
    if (item.dailyDemand === 0) return 999;
    return item.currentStock / item.dailyDemand;
  };

  const getRisk = (item) => {
    const leadTimeDemand = getLeadTimeDemand(item);

    if (
      item.currentStock < leadTimeDemand ||
      getCoverageDays(item) < item.leadTime
    ) {
      return "HIGH";
    }

    if (item.currentStock <= item.reorderPoint) {
      return "MEDIUM";
    }

    return "LOW";
  };

  const getRecommendation = (item) => {
    const leadTimeDemand = getLeadTimeDemand(item);
    const risk = getRisk(item);

    if (risk === "HIGH") {
      return "Reorder Now";
    }

    if (risk === "MEDIUM") {
      return "Plan Reorder";
    }

    return "Wait & Monitor";
  };

  const getRecommendedQuantity = (item) => {
    const leadTimeDemand = getLeadTimeDemand(item);

    const safetyStock = Math.ceil(item.dailyDemand * 2);

    return Math.max(
      leadTimeDemand + safetyStock - item.currentStock,
      item.reorderPoint - item.currentStock,
      0
    );
  };

  const getConfidence = (item) => {
    const risk = getRisk(item);

    if (risk === "HIGH") {
      return item.supplierReliability >= 90 ? 96 : 95;
    }

    if (risk === "MEDIUM") {
      return 89;
    }

    return 82;
  };

  const getExpectedDeliveryDate = (leadTime) => {
    const date = new Date();

    date.setDate(date.getDate() + Number(leadTime));

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // =========================================================
  // DERIVED DATA
  // =========================================================

  const enrichedInventory = useMemo(() => {
    return inventory.map((item) => ({
      ...item,
      risk: getRisk(item),
      recommendation: getRecommendation(item),
      leadTimeDemand: getLeadTimeDemand(item),
      coverageDays: getCoverageDays(item),
      recommendedQuantity: getRecommendedQuantity(item),
      confidence: getConfidence(item),
    }));
  }, [inventory]);

  const filteredInventory = enrichedInventory.filter((item) => {
    const matchesSearch =
      item.description
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      item.sku
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      item.category
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

    const matchesRisk =
      riskFilter === "ALL" || item.risk === riskFilter;

    return matchesSearch && matchesRisk;
  });

  // =========================================================
  // MANAGEMENT METRICS
  // =========================================================

  const reorderItems = enrichedInventory.filter(
    (item) => item.recommendedQuantity > 0
  );

  const highRiskItems = enrichedInventory.filter(
    (item) => item.risk === "HIGH"
  );

  const totalReorderQuantity = reorderItems.reduce(
    (total, item) => total + item.recommendedQuantity,
    0
  );

  const estimatedReorderCost = reorderItems.reduce(
    (total, item) =>
      total + item.recommendedQuantity * item.unitCost,
    0
  );

  const averageSupplierReliability =
    inventory.length > 0
      ? Math.round(
          inventory.reduce(
            (total, item) =>
              total + item.supplierReliability,
            0
          ) / inventory.length
        )
      : 0;

  const topPriorityItems = [...enrichedInventory]
    .sort((a, b) => {
      const riskScore = {
        HIGH: 3,
        MEDIUM: 2,
        LOW: 1,
      };

      if (riskScore[b.risk] !== riskScore[a.risk]) {
        return riskScore[b.risk] - riskScore[a.risk];
      }

      return b.dailyDemand - a.dailyDemand;
    })
    .slice(0, 3);

  // =========================================================
  // AI ANALYSIS
  // =========================================================

  const analyzeItem = (item) => {
    setSelectedItem({
      mode: "analysis",
      item,
    });

    setMessage("");
  };

  // =========================================================
  // REORDER WORKFLOW
  // =========================================================

  const handleCreateReorder = (
    item,
    quantity = null
  ) => {
    const defaultQuantity =
      Math.max(
        item.recommendedQuantity,
        1
      );

    const initialQuantity =
      quantity !== null
        ? quantity
        : defaultQuantity;

    setSelectedItem({
      mode: "reorder",
      item,
      suggestedQuantity: initialQuantity,
      estimatedCost:
        initialQuantity * item.unitCost,
      expectedDelivery:
        getExpectedDeliveryDate(item.leadTime),
    });

    setMessage("");
  };

  const confirmReorder = () => {
    if (
      !selectedItem ||
      selectedItem.mode !== "reorder"
    ) {
      return;
    }

    const quantity = Number(
      selectedItem.suggestedQuantity
    );

    if (!quantity || quantity <= 0) {
      setMessage(
        "Please enter a valid reorder quantity."
      );
      return;
    }

    const item = selectedItem.item;

    const newReorder = {
      id: Date.now(),
      sku: item.sku,
      description: item.description,
      supplier: item.supplier,
      quantity,
      unitCost: item.unitCost,
      estimatedCost:
        quantity * item.unitCost,
      leadTime: item.leadTime,
      expectedDelivery:
        selectedItem.expectedDelivery,
      status: "Created",
    };

    setReorderHistory((previous) => [
      ...previous,
      newReorder,
    ]);

    setSelectedItem(null);

    setMessage(
      `Reorder created successfully for ${item.description}.`
    );
  };

  // =========================================================
  // FORMATTERS
  // =========================================================

  const formatCurrency = (value) => {
    return `₹${Number(value).toLocaleString(
      "en-IN"
    )}`;
  };

  const riskClass = (risk) => {
    if (risk === "HIGH") return "risk-high";
    if (risk === "MEDIUM") return "risk-medium";
    return "risk-low";
  };

  // =========================================================
  // UI
  // =========================================================

  return (
    <div className="app">

      {/* =====================================================
          HEADER
      ===================================================== */}

      <header className="header">
        <div>
          <h1>AI Inventory Decision Assistant</h1>

          <p>
            AI-powered inventory risk analysis and
            reorder decision support
          </p>
        </div>

        <div className="header-badge">
          <span>●</span> AI Decision Support
        </div>
      </header>

      {/* =====================================================
          SUCCESS MESSAGE
      ===================================================== */}

      {message && (
        <div className="success-message">
          ✓ {message}
        </div>
      )}

      {/* =====================================================
          MANAGEMENT DASHBOARD
      ===================================================== */}

      <section className="section">

        <div className="section-heading">
          <div>
            <h2>Management Dashboard</h2>

            <p>
              High-level inventory health and
              AI-driven action insights
            </p>
          </div>
        </div>

        <div className="metrics-grid">

          <MetricCard
            title="Total SKUs"
            value={inventory.length}
            subtitle="Inventory items"
          />

          <MetricCard
            title="Reorder Required"
            value={reorderItems.length}
            subtitle="Items needing action"
          />

          <MetricCard
            title="High Risk Items"
            value={highRiskItems.length}
            subtitle="Potential stockout risk"
            danger
          />

          <MetricCard
            title="Total Reorder Quantity"
            value={`${totalReorderQuantity} units`}
            subtitle="AI recommended"
          />

          <MetricCard
            title="Estimated Reorder Cost"
            value={formatCurrency(
              estimatedReorderCost
            )}
            subtitle="Current recommendation"
          />

          <MetricCard
            title="Supplier Reliability"
            value={`${averageSupplierReliability}%`}
            subtitle="Average reliability"
          />
        </div>
      </section>

      {/* =====================================================
          AI PRIORITIZATION
      ===================================================== */}

      <section className="section">

        <div className="section-heading">
          <div>
            <h2>AI Inventory Prioritization</h2>

            <p>
              Items ranked according to inventory
              risk and business urgency
            </p>
          </div>
        </div>

        <div className="priority-grid">

          {topPriorityItems.map((item, index) => (
            <div
              className="priority-card"
              key={item.sku}
            >

              <div className="priority-number">
                #{index + 1}
              </div>

              <div className="priority-content">

                <div className="priority-title">
                  {item.description}
                </div>

                <div className="priority-sku">
                  {item.sku}
                </div>

                <div className="priority-row">
                  <span>Risk</span>

                  <span
                    className={`risk-badge ${riskClass(
                      item.risk
                    )}`}
                  >
                    {item.risk}
                  </span>
                </div>

                <div className="priority-row">
                  <span>AI Action</span>

                  <strong>
                    {item.recommendation}
                  </strong>
                </div>

                <div className="priority-row">
                  <span>Confidence</span>

                  <strong>
                    {item.confidence}%
                  </strong>
                </div>

              </div>
            </div>
          ))}
        </div>
      </section>

      {/* =====================================================
          INVENTORY DASHBOARD
      ===================================================== */}

      <section className="section">

        <div className="section-heading">
          <div>
            <h2>Inventory Dashboard</h2>

            <p>
              Search inventory and identify items
              requiring attention
            </p>
          </div>
        </div>

        {/* SEARCH */}

        <div className="filters">

          <input
            className="search-input"
            type="text"
            placeholder="Search SKU, product or category..."
            value={searchTerm}
            onChange={(event) =>
              setSearchTerm(event.target.value)
            }
          />

          <select
            className="filter-select"
            value={riskFilter}
            onChange={(event) =>
              setRiskFilter(event.target.value)
            }
          >
            <option value="ALL">
              All Risk Levels
            </option>

            <option value="HIGH">
              High Risk
            </option>

            <option value="MEDIUM">
              Medium Risk
            </option>

            <option value="LOW">
              Low Risk
            </option>
          </select>

        </div>

        {/* TABLE */}

        <div className="table-container">

          <table>

            <thead>
              <tr>
                <th>SKU</th>
                <th>Product</th>
                <th>Stock</th>
                <th>Daily Demand</th>
                <th>Lead Time</th>
                <th>Coverage</th>
                <th>Risk</th>
                <th>AI Action</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              {filteredInventory.map((item) => (

                <tr key={item.sku}>

                  <td>
                    <strong>{item.sku}</strong>
                  </td>

                  <td>
                    <div className="product-name">
                      {item.description}
                    </div>

                    <div className="product-category">
                      {item.category}
                    </div>
                  </td>

                  <td>
                    {item.currentStock}
                  </td>

                  <td>
                    {item.dailyDemand}/day
                  </td>

                  <td>
                    {item.leadTime} days
                  </td>

                  <td>
                    {item.coverageDays.toFixed(1)} days
                  </td>

                  <td>
                    <span
                      className={`risk-badge ${riskClass(
                        item.risk
                      )}`}
                    >
                      {item.risk}
                    </span>
                  </td>

                  <td>
                    <strong>
                      {item.recommendation}
                    </strong>
                  </td>

                  <td>
                    <button
                      className="primary-button small"
                      onClick={() =>
                        analyzeItem(item)
                      }
                    >
                      🤖 Analyze
                    </button>
                  </td>

                </tr>
              ))}

            </tbody>

          </table>

          {filteredInventory.length === 0 && (
            <div className="empty-state">
              No inventory items found.
            </div>
          )}

        </div>
      </section>

      {/* =====================================================
          REORDER HISTORY
      ===================================================== */}

      <section className="section">

        <div className="section-heading">
          <div>
            <h2>Reorder History</h2>

            <p>
              Orders created through the AI-assisted
              reorder workflow
            </p>
          </div>
        </div>

        {reorderHistory.length === 0 ? (

          <div className="empty-history">

            <div className="empty-icon">
              📦
            </div>

            <h3>No Reorders Created Yet</h3>

            <p>
              Analyze an inventory item and accept
              its recommendation to create a reorder.
            </p>

          </div>

        ) : (

          <div className="table-container">

            <table>

              <thead>

                <tr>
                  <th>SKU</th>
                  <th>Product</th>
                  <th>Supplier</th>
                  <th>Quantity</th>
                  <th>Estimated Cost</th>
                  <th>Lead Time</th>
                  <th>Expected Delivery</th>
                  <th>Status</th>
                </tr>

              </thead>

              <tbody>

                {reorderHistory.map((order) => (

                  <tr key={order.id}>

                    <td>
                      <strong>
                        {order.sku}
                      </strong>
                    </td>

                    <td>
                      {order.description}
                    </td>

                    <td>
                      {order.supplier}
                    </td>

                    <td>
                      {order.quantity} units
                    </td>

                    <td>
                      {formatCurrency(
                        order.estimatedCost
                      )}
                    </td>

                    <td>
                      {order.leadTime} days
                    </td>

                    <td>
                      {order.expectedDelivery}
                    </td>

                    <td>
                      <span className="status-created">
                        {order.status}
                      </span>
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </section>

      {/* =====================================================
          AI ANALYSIS MODAL
      ===================================================== */}

      {selectedItem &&
        selectedItem.mode === "analysis" && (

          <div
            className="modal-overlay"
            onClick={() =>
              setSelectedItem(null)
            }
          >

            <div
              className="modal"
              onClick={(event) =>
                event.stopPropagation()
              }
            >

              <div className="modal-header">

                <div>
                  <span className="ai-label">
                    🤖 AI INVENTORY ANALYSIS
                  </span>

                  <h2>
                    {selectedItem.item.description}
                  </h2>

                  <p>
                    SKU: {selectedItem.item.sku}
                  </p>
                </div>

                <button
                  className="close-button"
                  onClick={() =>
                    setSelectedItem(null)
                  }
                >
                  ×
                </button>

              </div>

              <div className="analysis-grid">

                <InfoBox
                  label="Risk Level"
                  value={
                    selectedItem.item.risk
                  }
                  highlight
                />

                <InfoBox
                  label="AI Recommendation"
                  value={
                    selectedItem.item
                      .recommendation
                  }
                />

                <InfoBox
                  label="Confidence"
                  value={`${selectedItem.item.confidence}%`}
                />

                <InfoBox
                  label="Current Stock"
                  value={`${selectedItem.item.currentStock} units`}
                />

                <InfoBox
                  label="Daily Demand"
                  value={`${selectedItem.item.dailyDemand} units`}
                />

                <InfoBox
                  label="Lead-Time Demand"
                  value={`${selectedItem.item.leadTimeDemand} units`}
                />

                <InfoBox
                  label="Stock Coverage"
                  value={`${selectedItem.item.coverageDays.toFixed(
                    1
                  )} days`}
                />

                <InfoBox
                  label="Supplier Reliability"
                  value={`${selectedItem.item.supplierReliability}%`}
                />

                <InfoBox
                  label="Unit Cost"
                  value={formatCurrency(
                    selectedItem.item.unitCost
                  )}
                />

              </div>

              {/* WHY */}

              <div className="reason-box">

                <h3>
                  Why is AI recommending this?
                </h3>

                <p>
                  Expected demand during the{" "}
                  <strong>
                    {selectedItem.item.leadTime}-day
                    supplier lead time
                  </strong>{" "}
                  is{" "}
                  <strong>
                    {
                      selectedItem.item
                        .leadTimeDemand
                    }{" "}
                    units
                  </strong>
                  , while current stock is only{" "}
                  <strong>
                    {
                      selectedItem.item
                        .currentStock
                    }{" "}
                    units
                  </strong>
                  .
                </p>

                {selectedItem.item.risk ===
                "HIGH" ? (

                  <p>
                    This creates a potential{" "}
                    <strong>
                      stock-out risk
                    </strong>
                    . Immediate replenishment
                    is recommended.
                  </p>

                ) : selectedItem.item.risk ===
                  "MEDIUM" ? (

                  <p>
                    Inventory is approaching the
                    replenishment threshold.
                    Planning a reorder can reduce
                    future stock-out risk.
                  </p>

                ) : (

                  <p>
                    Current inventory provides
                    sufficient coverage. The
                    recommended action is to
                    continue monitoring demand.
                  </p>

                )}

              </div>

              {/* RECOMMENDED QUANTITY */}

              <div className="recommendation-box">

                <div>

                  <span>
                    AI Recommended Quantity
                  </span>

                  <strong>
                    {
                      selectedItem.item
                        .recommendedQuantity
                    }{" "}
                    units
                  </strong>

                </div>

                <div>

                  <span>
                    Estimated Cost
                  </span>

                  <strong>
                    {formatCurrency(
                      selectedItem.item
                        .recommendedQuantity *
                        selectedItem.item
                          .unitCost
                    )}
                  </strong>

                </div>

              </div>

              {/* ACTIONS */}

              <div className="modal-actions">

                <button
                  className="secondary-button"
                  onClick={() =>
                    setSelectedItem(null)
                  }
                >
                  Close
                </button>

                {selectedItem.item
                  .recommendedQuantity > 0 && (

                  <button
                    className="primary-button"
                    onClick={() =>
                      handleCreateReorder(
                        selectedItem.item
                      )
                    }
                  >
                    Accept Recommendation →
                  </button>

                )}

              </div>

            </div>

          </div>
        )}

      {/* =====================================================
          REORDER REVIEW MODAL
      ===================================================== */}

      {selectedItem &&
        selectedItem.mode === "reorder" && (

          <div
            className="modal-overlay"
            onClick={() =>
              setSelectedItem(null)
            }
          >

            <div
              className="modal reorder-modal"
              onClick={(event) =>
                event.stopPropagation()
              }
            >

              <div className="modal-header">

                <div>

                  <span className="ai-label">
                    AI-ASSISTED REORDER
                  </span>

                  <h2>
                    Review Reorder
                  </h2>

                  <p>
                    Review the AI recommendation
                    before confirming the order.
                  </p>

                </div>

                <button
                  className="close-button"
                  onClick={() =>
                    setSelectedItem(null)
                  }
                >
                  ×
                </button>

              </div>

              {/* PRODUCT DETAILS */}

              <div className="review-product">

                <div>

                  <span>
                    Product
                  </span>

                  <strong>
                    {
                      selectedItem.item
                        .description
                    }
                  </strong>

                </div>

                <div>

                  <span>
                    SKU
                  </span>

                  <strong>
                    {
                      selectedItem.item.sku
                    }
                  </strong>

                </div>

                <div>

                  <span>
                    Supplier
                  </span>

                  <strong>
                    {
                      selectedItem.item
                        .supplier
                    }
                  </strong>

                </div>

              </div>

              {/* QUANTITY */}

              <div className="quantity-editor">

                <label>
                  Order Quantity
                </label>

                <input
                  type="number"
                  min="1"
                  value={
                    selectedItem
                      .suggestedQuantity
                  }
                  onChange={(event) => {

                    const quantity =
                      Number(
                        event.target.value
                      );

                    setSelectedItem(
                      (previous) => ({
                        ...previous,

                        suggestedQuantity:
                          quantity,

                        estimatedCost:
                          quantity *
                          previous.item
                            .unitCost,
                      })
                    );
                  }}
                />

                <small>
                  AI suggested:{" "}
                  {
                    selectedItem.item
                      .recommendedQuantity
                  }{" "}
                  units
                </small>

              </div>

              {/* ORDER SUMMARY */}

              <div className="order-summary">

                <div className="summary-row">

                  <span>
                    Unit Cost
                  </span>

                  <strong>
                    {formatCurrency(
                      selectedItem.item
                        .unitCost
                    )}
                  </strong>

                </div>

                <div className="summary-row">

                  <span>
                    Estimated Cost
                  </span>

                  <strong>
                    {formatCurrency(
                      Number(
                        selectedItem
                          .suggestedQuantity
                      ) *
                        selectedItem.item
                          .unitCost
                    )}
                  </strong>

                </div>

                <div className="summary-row">

                  <span>
                    Supplier
                  </span>

                  <strong>
                    {
                      selectedItem.item
                        .supplier
                    }
                  </strong>

                </div>

                <div className="summary-row">

                  <span>
                    Supplier Reliability
                  </span>

                  <strong>
                    {
                      selectedItem.item
                        .supplierReliability
                    }%
                  </strong>

                </div>

                <div className="summary-row">

                  <span>
                    Lead Time
                  </span>

                  <strong>
                    {
                      selectedItem.item
                        .leadTime
                    }{" "}
                    days
                  </strong>

                </div>

                <div className="summary-row">

                  <span>
                    Expected Delivery
                  </span>

                  <strong>
                    {
                      selectedItem
                        .expectedDelivery
                    }
                  </strong>

                </div>

              </div>

              {/* DECISION NOTE */}

              <div className="decision-note">

                <span>💡</span>

                <p>
                  The AI recommendation can be
                  adjusted by the business user
                  before confirmation. This keeps
                  the manager in control of the
                  final inventory decision.
                </p>

              </div>

              {/* ACTIONS */}

              <div className="modal-actions">

                <button
                  className="secondary-button"
                  onClick={() =>
                    setSelectedItem(null)
                  }
                >
                  Cancel
                </button>

                <button
                  className="primary-button"
                  onClick={confirmReorder}
                >
                  ✓ Confirm Reorder
                </button>

              </div>

            </div>

          </div>
        )}

      {/* =====================================================
          FOOTER
      ===================================================== */}

      <footer className="footer">

        <strong>
          AI Inventory Decision Assistant
        </strong>

        <span>
          Mini business decision-support demo
        </span>

      </footer>

    </div>
  );
}

// =============================================================
// METRIC CARD
// =============================================================

function MetricCard({
  title,
  value,
  subtitle,
  danger = false,
}) {
  return (
    <div
      className={`metric-card ${
        danger ? "metric-danger" : ""
      }`}
    >

      <span className="metric-title">
        {title}
      </span>

      <strong className="metric-value">
        {value}
      </strong>

      <span className="metric-subtitle">
        {subtitle}
      </span>

    </div>
  );
}

// =============================================================
// INFO BOX
// =============================================================

function InfoBox({
  label,
  value,
  highlight = false,
}) {
  return (
    <div
      className={`info-box ${
        highlight ? "info-highlight" : ""
      }`}
    >

      <span>
        {label}
      </span>

      <strong>
        {value}
      </strong>

    </div>
  );
}

export default App;