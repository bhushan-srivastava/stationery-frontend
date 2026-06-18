import { useState } from "react";
import type { FormEvent } from "react";
import { getErrorMessage, getFieldErrors } from "../../shared/api/apiError";
import { useStationery } from "../stationery/useStationery";
import { useOrder } from "./useOrder";
import type {
  CreateOrderItemRequest,
  CreateOrderRequest,
  OrderResponse,
  OrderStatus,
} from "./orderTypes";
import type { StationeryItemResponse } from "../stationery/stationeryTypes";

type RoleView = "ADMIN" | "EMPLOYEE";

type CartItem = {
  itemCode: string;
  itemName: string;
  unitPrice: number;
  availableQuantity: number;
  quantity: number;
};

type EmployeeOrderForm = {
  employeeCode: string;
  projectCode: string;
};

const initialEmployeeForm: EmployeeOrderForm = {
  employeeCode: "EMP001",
  projectCode: "PRJ002",
};

export default function OrderPage() {
  const {
    orders,
    loading: ordersLoading,
    error: ordersError,
    createOrder,
    updateOrderStatus,
  } = useOrder();

  const {
    items,
    loading: itemsLoading,
    error: itemsError,
    refetch: refetchItems,
  } = useStationery();

  const [roleView, setRoleView] = useState<RoleView>("EMPLOYEE");

  const [employeeForm, setEmployeeForm] =
    useState<EmployeeOrderForm>(initialEmployeeForm);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [formError, setFormError] = useState<unknown>(null);
  const [submitting, setSubmitting] = useState(false);

  const [selectedOrder, setSelectedOrder] = useState<OrderResponse | null>(
    null,
  );
  const [submittedOrder, setSubmittedOrder] = useState<OrderResponse | null>(
    null,
  );
  const [statusUpdatingOrderCode, setStatusUpdatingOrderCode] = useState<
    string | null
  >(null);

  const fieldErrors = getFieldErrors(formError);

  function addToCart(item: StationeryItemResponse) {
    if (item.availableQuantity <= 0) {
      return;
    }

    const existingItem = cartItems.find(
      (cartItem) => cartItem.itemCode === item.itemCode,
    );

    if (existingItem) {
      setCartItems(
        cartItems.map((cartItem) =>
          cartItem.itemCode === item.itemCode
            ? {
                ...cartItem,
                quantity: Math.min(
                  cartItem.quantity + 1,
                  cartItem.availableQuantity,
                ),
              }
            : cartItem,
        ),
      );

      return;
    }

    setCartItems([
      ...cartItems,
      {
        itemCode: item.itemCode,
        itemName: item.itemName,
        unitPrice: item.unitPrice,
        availableQuantity: item.availableQuantity,
        quantity: 1,
      },
    ]);
  }

  function updateCartQuantity(itemCode: string, quantity: number) {
    if (quantity < 1) {
      return;
    }

    setCartItems(
      cartItems.map((cartItem) =>
        cartItem.itemCode === itemCode
          ? {
              ...cartItem,
              quantity: Math.min(quantity, cartItem.availableQuantity),
            }
          : cartItem,
      ),
    );
  }

  function removeFromCart(itemCode: string) {
    setCartItems(
      cartItems.filter((cartItem) => cartItem.itemCode !== itemCode),
    );
  }

  function clearCart() {
    setCartItems([]);
    setFormError(null);
  }

  function buildCreatePayload(): CreateOrderRequest {
    const orderItems: CreateOrderItemRequest[] = cartItems.map((cartItem) => ({
      itemCode: cartItem.itemCode,
      quantity: cartItem.quantity,
    }));

    return {
      employeeCode: employeeForm.employeeCode.trim(),
      projectCode: employeeForm.projectCode.trim(),
      items: orderItems,
    };
  }

  async function handleSubmitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (cartItems.length === 0) {
      setFormError({
        message: "Please add at least one item to cart.",
      });

      return;
    }

    try {
      setSubmitting(true);
      setFormError(null);

      const createdOrder = await createOrder(buildCreatePayload());

      await refetchItems();

      setSubmittedOrder(createdOrder);
      setCartItems([]);
      setEmployeeForm(initialEmployeeForm);
    } catch (err) {
      setFormError(err);
    } finally {
      setSubmitting(false);
    }
  }

  function getCartTotal() {
    return cartItems.reduce(
      (total, cartItem) => total + cartItem.unitPrice * cartItem.quantity,
      0,
    );
  }

  function openOrderDetails(order: OrderResponse) {
    setSelectedOrder(order);
  }

  function closeOrderDetails() {
    setSelectedOrder(null);
  }

  function getAllowedStatusActions(order: OrderResponse): OrderStatus[] {
    if (order.status === "CREATED") {
      return ["APPROVED", "REJECTED", "CANCELLED"];
    }

    if (order.status === "APPROVED") {
      return ["FULFILLED", "CANCELLED"];
    }

    return [];
  }

  function getStatusButtonClass(status: OrderStatus) {
    if (status === "REJECTED" || status === "CANCELLED") {
      return "btn btn-danger btn-icon";
    }

    return "btn btn-primary";
  }

  function getStatusIcon(status: OrderStatus) {
    if (status === "APPROVED") {
      return <span>&#9989;</span>;
    }

    if (status === "REJECTED") {
      return <span>&#10060;</span>;
    }

    if (status === "FULFILLED") {
      return <span>&#128230;</span>;
    }

    if (status === "CANCELLED") {
      return <span>&#9940;</span>;
    }

    return <span>?</span>;
  }

  async function handleUpdateOrderStatus(
    order: OrderResponse,
    status: OrderStatus,
  ) {
    const shouldUpdate = window.confirm(
      `Change order ${order.orderCode} from ${order.status} to ${status}?`,
    );

    if (!shouldUpdate) {
      return;
    }

    try {
      setStatusUpdatingOrderCode(order.orderCode);

      const updatedOrder = await updateOrderStatus(order.orderCode, status);

      if (status === "REJECTED" || status === "CANCELLED") {
        await refetchItems();
      }

      if (selectedOrder?.orderCode === updatedOrder.orderCode) {
        setSelectedOrder(updatedOrder);
      }
    } catch (err) {
      alert(getErrorMessage(err));
    } finally {
      setStatusUpdatingOrderCode(null);
    }
  }

  function renderRoleSwitcher() {
    return (
      <div className="btn-row">
        <button
          type="button"
          className={`btn ${roleView === "EMPLOYEE" ? "btn-primary" : "btn-secondary"}`}
          onClick={() => setRoleView("EMPLOYEE")}
        >
          Employee View
        </button>

        <button
          type="button"
          className={`btn ${roleView === "ADMIN" ? "btn-primary" : "btn-secondary"}`}
          onClick={() => setRoleView("ADMIN")}
        >
          Admin View
        </button>
      </div>
    );
  }

  function renderEmployeeView() {
    return (
      <div>
        <section className="card">
          <h2>Create Order</h2>

          {formError ? (
            <div className="error-box">{getErrorMessage(formError)}</div>
          ) : (
            ""
          )}

          <form className="form" onSubmit={handleSubmitOrder}>
            <div className="form-row">
              <div className="field">
                <label>Employee Code</label>
                <input
                  className="input"
                  value={employeeForm.employeeCode}
                  onChange={(event) =>
                    setEmployeeForm({
                      ...employeeForm,
                      employeeCode: event.target.value,
                    })
                  }
                />
                {fieldErrors.employeeCode && (
                  <div className="error">{fieldErrors.employeeCode}</div>
                )}
              </div>

              <div className="field">
                <label>Project Code</label>
                <input
                  className="input"
                  value={employeeForm.projectCode}
                  onChange={(event) =>
                    setEmployeeForm({
                      ...employeeForm,
                      projectCode: event.target.value,
                    })
                  }
                />
                {fieldErrors.projectCode && (
                  <div className="error">{fieldErrors.projectCode}</div>
                )}
              </div>
            </div>

            <div className="btn-row">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
              >
                {submitting ? "Submitting..." : "Submit Order"}
              </button>

              <button
                type="button"
                className="btn btn-secondary"
                onClick={clearCart}
              >
                Clear Cart
              </button>
            </div>
          </form>
        </section>

        <section className="card">
          <h2>My Cart</h2>

          {cartItems.length === 0 && (
            <div className="loading">0 product(s) in cart</div>
          )}

          {cartItems.length > 0 && (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Item Code</th>
                    <th>Name</th>
                    <th>Unit Price</th>
                    <th>Quantity</th>
                    <th>Line Total</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {cartItems.map((cartItem) => (
                    <tr key={cartItem.itemCode}>
                      <td>{cartItem.itemCode}</td>
                      <td>{cartItem.itemName}</td>
                      <td>{cartItem.unitPrice}</td>
                      <td>
                        <input
                          className="input"
                          type="number"
                          value={cartItem.quantity}
                          style={{ width: "90px" }}
                          onChange={(event) =>
                            updateCartQuantity(
                              cartItem.itemCode,
                              Number(event.target.value),
                            )
                          }
                        />
                      </td>
                      <td>{cartItem.unitPrice * cartItem.quantity}</td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-danger btn-icon"
                          onClick={() => removeFromCart(cartItem.itemCode)}
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}

                  <tr>
                    <td colSpan={4}>
                      <strong>Total</strong>
                    </td>
                    <td>
                      <strong>{getCartTotal()}</strong>
                    </td>
                    <td></td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="card">
          <h2>Products</h2>

          {itemsLoading && <div className="loading">Loading products...</div>}

          {itemsError && (
            <div className="error-box">{getErrorMessage(itemsError)}</div>
          )}

          {!itemsLoading && !itemsError && (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Item Code</th>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Available Quantity</th>
                    <th>Unit Price</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {items.map((item) => (
                    <tr key={item.itemCode}>
                      <td>{item.itemCode}</td>
                      <td>{item.itemName}</td>
                      <td>{item.category}</td>
                      <td>{item.availableQuantity}</td>
                      <td>{item.unitPrice}</td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-primary"
                          onClick={() => addToCart(item)}
                          disabled={item.availableQuantity <= 0}
                        >
                          Add to Cart
                        </button>
                      </td>
                    </tr>
                  ))}

                  {items.length === 0 && (
                    <tr>
                      <td colSpan={6}>No products found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    );
  }

  function renderAdminView() {
    return (
      <section className="card">
        <h2>Order Management</h2>

        {ordersLoading && <div className="loading">Loading orders...</div>}

        {ordersError && (
          <div className="error-box">{getErrorMessage(ordersError)}</div>
        )}

        {!ordersLoading && !ordersError && (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Order Code</th>
                  <th>Employee</th>
                  <th>Project</th>
                  <th>Status</th>
                  <th>Total Amount</th>
                  <th>Item Count</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {orders.map((order) => {
                  const allowedActions = getAllowedStatusActions(order);
                  const isUpdating =
                    statusUpdatingOrderCode === order.orderCode;

                  return (
                    <tr key={order.orderCode}>
                      <td>{order.orderCode}</td>
                      <td>{order.employeeCode}</td>
                      <td>{order.projectCode}</td>
                      <td>{order.status}</td>
                      <td>{order.totalAmount}</td>
                      <td>{order.items.length}</td>
                      <td>
                        <div className="btn-row">
                          <button
                            type="button"
                            className="btn btn-icon"
                            onClick={() => openOrderDetails(order)}
                            disabled={isUpdating}
                            title="View details"
                            aria-label="View details"
                          >
                            &#128065;
                          </button>

                          {allowedActions.map((status) => (
                            <button
                              key={status}
                              type="button"
                              // className={`${getStatusButtonClass(status)} btn-icon`}
                              className={`btn btn-icon`}
                              onClick={() =>
                                handleUpdateOrderStatus(order, status)
                              }
                              disabled={isUpdating}
                              title={status}
                              aria-label={status}
                            >
                              {isUpdating ? "..." : getStatusIcon(status)}
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {orders.length === 0 && (
                  <tr>
                    <td colSpan={7}>No orders found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    );
  }

  function renderSubmittedOrderModal() {
    if (!submittedOrder) {
      return null;
    }

    return (
      <div className="modal-backdrop">
        <div className="modal">
          <div className="modal-header">
            <h2 className="modal-title">Order Submitted</h2>

            <button
              type="button"
              className="modal-close"
              onClick={() => setSubmittedOrder(null)}
            >
              X
            </button>
          </div>

          <div className="card">
            <p>Your order has been created successfully.</p>

            <p>
              <strong>Order Code:</strong> {submittedOrder.orderCode}
            </p>

            <p>
              <strong>Status:</strong> {submittedOrder.status}
            </p>

            <p>
              <strong>Total Amount:</strong> {submittedOrder.totalAmount}
            </p>

            <p className="loading">
              Please keep this order code for future reference.
            </p>
          </div>

          <div className="btn-row">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setSelectedOrder(submittedOrder);
                setSubmittedOrder(null);
              }}
            >
              View Details
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setSubmittedOrder(null)}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  function renderOrderDetailsModal() {
    if (!selectedOrder) {
      return null;
    }

    return (
      <div className="modal-backdrop">
        <div className="modal">
          <div className="modal-header">
            <h2 className="modal-title">Order Details</h2>

            <button
              type="button"
              className="modal-close"
              onClick={closeOrderDetails}
            >
              X
            </button>
          </div>

          <div className="card">
            <p>
              <strong>Order Code:</strong> {selectedOrder.orderCode}
            </p>
            <p>
              <strong>Employee:</strong> {selectedOrder.employeeCode}
            </p>
            <p>
              <strong>Project:</strong> {selectedOrder.projectCode}
            </p>
            <p>
              <strong>Status:</strong> {selectedOrder.status}
            </p>
            <p>
              <strong>Total Amount:</strong> {selectedOrder.totalAmount}
            </p>
          </div>

          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Item Code</th>
                  <th>Quantity</th>
                  <th>Unit Price</th>
                  <th>Line Total</th>
                </tr>
              </thead>

              <tbody>
                {selectedOrder.items.map((item, index) => (
                  <tr key={`${item.itemCode}-${index}`}>
                    <td>{item.itemCode}</td>
                    <td>{item.quantity}</td>
                    <td>{item.unitPrice}</td>
                    <td>{item.lineTotal}</td>
                  </tr>
                ))}

                {selectedOrder.items.length === 0 && (
                  <tr>
                    <td colSpan={4}>No order items found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="btn-row" style={{ marginTop: "14px" }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={closeOrderDetails}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div
        className="btn-row"
        style={{ justifyContent: "space-between", marginBottom: "16px" }}
      >
        <h1 className="page-title">Orders</h1>

        {renderRoleSwitcher()}
      </div>

      {roleView === "ADMIN" ? renderAdminView() : renderEmployeeView()}

      {renderOrderDetailsModal()}
      {renderSubmittedOrderModal()}
    </div>
  );
}
