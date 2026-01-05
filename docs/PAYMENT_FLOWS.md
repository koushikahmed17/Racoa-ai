# Payment Flow Diagrams

## Stripe Payment Flow

```mermaid
sequenceDiagram
    participant User
    participant :Order
    participant :Payment
    participant :StripeAPI

    User->>:Order: <<Create>> CreateOrder()
    :Order->>:Order: ValidateItems()
    :Order->>:Order: CalculateTotal()
    :Order-->>User: Order Created<br/>(Status: PENDING)

    User->>:Payment: <<Create>> InitiatePayment(provider: STRIPE)
    :Payment->>:StripeAPI: CreateCheckoutSession(amount)
    :StripeAPI-->>:Payment: CheckoutSession<br/>(sessionId, paymentUrl)
    :Payment->>:Payment: CreatePaymentRecord()
    :Payment-->>User: PaymentUrl

    User->>:StripeAPI: CompletePayment()
    :StripeAPI->>:StripeAPI: ProcessPayment()
    :StripeAPI->>:Payment: Webhook: checkout.session.completed
    :Payment->>:Payment: UpdatePaymentStatus(SUCCESS)
    :Payment->>:Order: UpdateOrderStatus(PAID)
    :Payment->>:Order: ReduceStock()
    :Payment-->>:StripeAPI: 200 OK
    :StripeAPI-->>User: Redirect to Success Page
```

## bKash Payment Flow

```mermaid
sequenceDiagram
    participant User
    participant :Order
    participant :Payment
    participant :BkashAPI

    User->>:Order: <<Create>> CreateOrder()
    :Order->>:Order: ValidateItems()
    :Order->>:Order: CalculateTotal()
    :Order-->>User: Order Created<br/>(Status: PENDING)

    User->>:Payment: <<Create>> InitiatePayment(provider: BKASH)
    :Payment->>:BkashAPI: GetAccessToken()
    :BkashAPI-->>:Payment: AccessToken
    :Payment->>:BkashAPI: CreatePayment(amount, token)
    :BkashAPI-->>:Payment: PaymentResponse<br/>(paymentID, paymentUrl)
    :Payment->>:Payment: CreatePaymentRecord()
    :Payment-->>User: PaymentUrl

    User->>:BkashAPI: CompletePayment()
    :BkashAPI->>:BkashAPI: ProcessPayment()
    :BkashAPI->>:Payment: Webhook: paymentStatus
    :Payment->>:BkashAPI: QueryPaymentStatus(paymentID)
    :BkashAPI-->>:Payment: PaymentStatus(SUCCESS)
    :Payment->>:Payment: UpdatePaymentStatus(SUCCESS)
    :Payment->>:Order: UpdateOrderStatus(PAID)
    :Payment->>:Order: ReduceStock()
    :Payment-->>:BkashAPI: 200 OK
    :BkashAPI-->>User: Redirect to Success Page
```
