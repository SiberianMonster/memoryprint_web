
export enum OrderStatus {
  AwaitingPayment = 'AWAITING_PAYMENT',
  PaymentInProgress = 'PAYMENT_IN_PROGRESS',
  Paid = 'PAID',
  InPrint = 'IN_PRINT',
  ReadyForDelivery = 'READY_FOR_DELIVERY',
  InDelivery = 'IN_DELIVERY',
  Completed = 'COMPLETED',
  Cancelled = 'CANCELLED',
}

export enum OrderTab {
  Active = 1,
  Old = 2,
}
export const OrderStatusLabels = {
  [OrderStatus.AwaitingPayment]: 'Ожидает оплаты',
  [OrderStatus.PaymentInProgress]: 'Проверка оплаты',
  [OrderStatus.Paid]: 'Оплачен',
  [OrderStatus.InPrint]: 'В печати',
  [OrderStatus.ReadyForDelivery]: 'Передается в Службу Доставки',
  [OrderStatus.InDelivery]: 'Передан в Службу Доставки',
  [OrderStatus.Completed]: 'Выполнен',
  [OrderStatus.Cancelled]: 'Отменен',
}
