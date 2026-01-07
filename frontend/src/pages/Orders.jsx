import { useState, useEffect } from 'react';
import { Plus, Eye, X } from 'lucide-react';
import { Card, CardContent } from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import api from '../services/api';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedItems, setSelectedItems] = useState([]);
  const [selectedTable, setSelectedTable] = useState('');

  useEffect(() => {
    fetchOrders();
    fetchMenuItems();
    fetchTables();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await api.get('/orders');
      if (response.data.success) {
        setOrders(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMenuItems = async () => {
    try {
      const response = await api.get('/menu');
      if (response.data.success) {
        setMenuItems(response.data.data.filter(item => item.isAvailable));
      }
    } catch (error) {
      console.error('Error fetching menu:', error);
    }
  };

  const fetchTables = async () => {
    try {
      const response = await api.get('/tables');
      if (response.data.success) {
        setTables(response.data.data.filter(table => table.status === 'Available'));
      }
    } catch (error) {
      console.error('Error fetching tables:', error);
    }
  };

  const handleAddItem = (menuItem) => {
    const existingItem = selectedItems.find(item => item.menuItemId === menuItem._id);
    if (existingItem) {
      setSelectedItems(selectedItems.map(item =>
        item.menuItemId === menuItem._id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setSelectedItems([...selectedItems, {
        menuItemId: menuItem._id,
        name: menuItem.name,
        price: menuItem.price,
        quantity: 1
      }]);
    }
  };

  const handleRemoveItem = (menuItemId) => {
    setSelectedItems(selectedItems.filter(item => item.menuItemId !== menuItemId));
  };

  const handleQuantityChange = (menuItemId, newQuantity) => {
    if (newQuantity < 1) return;
    setSelectedItems(selectedItems.map(item =>
      item.menuItemId === menuItemId
        ? { ...item, quantity: newQuantity }
        : item
    ));
  };

  const calculateTotal = () => {
    return selectedItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };

  const handleCreateOrder = async (e) => {
    e.preventDefault();
    if (!selectedTable || selectedItems.length === 0) {
      alert('Please select table and add items');
      return;
    }

    try {
      const orderData = {
        tableNumber: parseInt(selectedTable),
        items: selectedItems.map(item => ({
          menuItemId: item.menuItemId,
          quantity: item.quantity
        }))
      };

      const response = await api.post('/orders', orderData);
      if (response.data.success) {
        alert('Order created successfully!');
        fetchOrders();
        fetchTables();
        setShowCreateModal(false);
        setSelectedItems([]);
        setSelectedTable('');
      }
    } catch (error) {
      console.error('Error creating order:', error);
      alert(error.response?.data?.message || 'Failed to create order');
    }
  };

  const getStatusBadgeVariant = (status) => {
    const variants = {
      Placed: 'placed',
      Preparing: 'preparing',
      Ready: 'ready',
      Served: 'served',
      Paid: 'paid',
    };
    return variants[status] || 'default';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Order Management</h1>
          <p className="text-gray-400 mt-1">Create and manage customer orders</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors"
        >
          <Plus className="w-5 h-5" />
          Create Order
        </button>
      </div>

      {/* Status Legend */}
      <div className="flex items-center gap-4 p-4 bg-gray-900 rounded-lg border border-gray-800">
        <span className="text-sm text-gray-400">Status Flow:</span>
        <div className="flex items-center gap-2">
          <Badge variant="placed">Placed</Badge>
          <span className="text-gray-600">→</span>
          <Badge variant="preparing">Preparing</Badge>
          <span className="text-gray-600">→</span>
          <Badge variant="ready">Ready</Badge>
          <span className="text-gray-600">→</span>
          <Badge variant="served">Served</Badge>
          <span className="text-gray-600">→</span>
          <Badge variant="paid">Paid</Badge>
        </div>
      </div>

      {/* Orders List */}
      {orders.length > 0 ? (
        <div className="space-y-4">
          {orders.map((order) => (
            <Card key={order._id} className="hover:shadow-xl transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <h3 className="text-lg font-semibold text-white">{order.orderNumber}</h3>
                      <Badge variant={getStatusBadgeVariant(order.status)}>
                        {order.status}
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                      <div>
                        <p className="text-xs text-gray-400">Table</p>
                        <p className="text-sm font-medium text-white">Table {order.tableNumber}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-400">Items</p>
                        <p className="text-sm font-medium text-white">{order.items?.length || 0} items</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-400">Amount</p>
                        <p className="text-sm font-medium text-white">₹{order.totalAmount}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-400">Time</p>
                        <p className="text-sm font-medium text-white">
                          {new Date(order.createdAt).toLocaleTimeString('en-US', {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {order.items?.map((item, index) => (
                        <span key={index} className="text-xs px-2 py-1 bg-gray-800 text-gray-300 rounded">
                          {item.quantity}x {item.menuItemId?.name || 'Item'}
                        </span>
                      ))}
                    </div>
                  </div>

                  <button className="p-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg transition-colors">
                    <Eye className="w-5 h-5" />
                  </button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-gray-400">No orders yet</p>
        </div>
      )}

      {/* Create Order Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-gray-900 rounded-xl w-full max-w-4xl border border-gray-800 my-8">
            <div className="p-6 border-b border-gray-800 flex items-center justify-between">
              <h2 className="text-xl font-bold text-white">Create New Order</h2>
              <button onClick={() => setShowCreateModal(false)} className="text-gray-400 hover:text-white">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleCreateOrder} className="p-6 space-y-6">
              {/* Select Table */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Select Table *
                </label>
                <select
                  required
                  value={selectedTable}
                  onChange={(e) => setSelectedTable(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">Choose table...</option>
                  {tables.map(table => (
                    <option key={table._id} value={table.tableNumber}>
                      Table {table.tableNumber}
                    </option>
                  ))}
                </select>
              </div>

              {/* Menu Items Grid */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-3">
                  Select Items
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 max-h-64 overflow-y-auto p-1">
                  {menuItems.map(item => (
                    <button
                      key={item._id}
                      type="button"
                      onClick={() => handleAddItem(item)}
                      className="p-3 bg-gray-800 hover:bg-gray-700 rounded-lg text-left transition-colors border border-gray-700"
                    >
                      <p className="font-medium text-white text-sm">{item.name}</p>
                      <p className="text-xs text-gray-400 mt-1">{item.category}</p>
                      <p className="text-sm font-semibold text-primary-400 mt-1">₹{item.price}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Selected Items */}
              {selectedItems.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-3">
                    Order Items ({selectedItems.length})
                  </label>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {selectedItems.map((item) => (
                      <div key={item.menuItemId} className="flex items-center justify-between p-3 bg-gray-800 rounded-lg">
                        <div className="flex-1">
                          <p className="font-medium text-white">{item.name}</p>
                          <p className="text-sm text-gray-400">₹{item.price} × {item.quantity}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleQuantityChange(item.menuItemId, item.quantity - 1)}
                              className="w-8 h-8 bg-gray-700 hover:bg-gray-600 rounded text-white"
                            >
                              -
                            </button>
                            <span className="w-8 text-center text-white">{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => handleQuantityChange(item.menuItemId, item.quantity + 1)}
                              className="w-8 h-8 bg-gray-700 hover:bg-gray-600 rounded text-white"
                            >
                              +
                            </button>
                          </div>
                          <p className="text-white font-semibold w-20 text-right">₹{item.price * item.quantity}</p>
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(item.menuItemId)}
                            className="text-red-400 hover:text-red-300"
                          >
                            <X className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Total */}
                  <div className="mt-4 pt-4 border-t border-gray-700">
                    <div className="flex items-center justify-between text-xl font-bold">
                      <span className="text-gray-300">Total Amount:</span>
                      <span className="text-white">₹{calculateTotal()}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 px-4 py-3 bg-gray-800 text-gray-300 rounded-lg hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!selectedTable || selectedItems.length === 0}
                  className="flex-1 px-4 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Place Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}