let ioInstance = null;

export function initSocketIO(io) {
  ioInstance = io;

  io.on('connection', (socket) => {
    // console.log(`[Socket.IO] Client connected: ${socket.id}`);

    socket.on('join_admin_room', () => {
      socket.join('admin_dashboard');
    });

    socket.on('disconnect', () => {
      // console.log(`[Socket.IO] Client disconnected: ${socket.id}`);
    });
  });
}

export function emitNewOrder(order) {
  if (ioInstance) {
    ioInstance.to('admin_dashboard').emit('order:new', order);
    ioInstance.emit('order:created', {
      orderReference: order.orderReference,
      totalAmount: order.totalAmount,
    });
  }
}

export function emitOrderStatusUpdated(order) {
  if (ioInstance) {
    ioInstance.to('admin_dashboard').emit('order:status_updated', order);
    ioInstance.emit(`order:updated:${order.orderReference}`, order);
  }
}

export function emitPaymentRecorded(order, paymentRecord) {
  if (ioInstance) {
    ioInstance.to('admin_dashboard').emit('payment:recorded', { order, paymentRecord });
    ioInstance.emit(`order:updated:${order.orderReference}`, order);
  }
}
