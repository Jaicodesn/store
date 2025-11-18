# Complete End-to-End System Flow

## Master Flow: All User Types

```mermaid
flowchart TB
    Start([User Visits Vasudha Store]) --> UserType{User Type?}
    
    %% GUEST PATH
    UserType -->|New Visitor| GuestBrowse[Browse as Guest]
    GuestBrowse --> GuestActions{Action?}
    
    GuestActions -->|View Products| ProductAPI1[GET /api/products]
    ProductAPI1 --> ProductDB1[(Query Product Table<br/>Filter, Search, Sort)]
    ProductDB1 --> ShowProducts1[Display Product Grid<br/>Images, Prices, Stock]
    ShowProducts1 --> GuestActions
    
    GuestActions -->|Add to Cart| LocalCart[Add to localStorage<br/>vasudha_cart]
    LocalCart --> CartEvent1[Dispatch cartUpdated Event]
    CartEvent1 --> UpdateCounter1[Update Cart Counter Badge]
    UpdateCounter1 --> GuestActions
    
    GuestActions -->|Checkout| GuestCheckout{Checkout As?}
    
    GuestCheckout -->|Guest User| GuestAPI[POST /api/auth/guest]
    GuestAPI --> CreateGuestUser[(Create User<br/>role=GUEST, password=null)]
    CreateGuestUser --> CreateGuestCustomer[(Create Customer<br/>isGuest=true<br/>guestExpiry=7days)]
    CreateGuestCustomer --> GuestJWT[Generate JWT 24h]
    GuestJWT --> GuestOrder[Place Order Process]
    
    GuestCheckout -->|Sign Up| SignupForm[Show Signup Form]
    SignupForm --> SignupAPI[POST /api/auth/signup]
    SignupAPI --> CreateUser[(Create User<br/>role=CUSTOMER)]
    CreateUser --> CreateCustomer[(Create Customer<br/>isGuest=false)]
    CreateCustomer --> MigrateCart[Migrate localStorage Cart<br/>to Database]
    MigrateCart --> CustomerJWT[Generate JWT]
    CustomerJWT --> CustomerDashboard
    
    %% CUSTOMER PATH
    UserType -->|Returning Customer| LoginForm[Show Login Form]
    LoginForm --> LoginAPI[POST /api/auth/login]
    LoginAPI --> ValidateCreds{Valid<br/>Credentials?}
    ValidateCreds -->|No| LoginError[401 Error]
    LoginError --> LoginForm
    
    ValidateCreds -->|Yes| QueryUserCustomer[(Query User<br/>Join Customer Table)]
    QueryUserCustomer --> CheckCustomerRole{Role =<br/>CUSTOMER?}
    CheckCustomerRole -->|No| LoginError
    CheckCustomerRole -->|Yes| GenCustomerJWT[Generate JWT<br/>Include loyaltyPoints]
    GenCustomerJWT --> StoreSession[Store in localStorage<br/>vasudha_token<br/>vasudha_user]
    StoreSession --> CustomerDashboard[Customer Dashboard]
    
    CustomerDashboard --> CustomerActions{Choose Action}
    
    %% CUSTOMER SHOPPING
    CustomerActions -->|Shop| BrowseProducts[Browse Products]
    BrowseProducts --> ProductAPI2[GET /api/products]
    ProductAPI2 --> ProductDB2[(Query Products<br/>category, featured, trending)]
    ProductDB2 --> ShowProducts2[Display with Filters]
    ShowProducts2 --> ProductDetail{View<br/>Details?}
    
    ProductDetail -->|Yes| ProductPage[GET /api/products/id]
    ProductPage --> ProductQuery[(Query Product<br/>Include Reviews)]
    ProductQuery --> ShowDetail[Show: Images, Price<br/>Stock, Sizes, Colors<br/>Reviews, Rating]
    ShowDetail --> ProductActions{Action?}
    
    ProductActions -->|Add to Cart| AddCartAPI[Add to Cart]
    AddCartAPI --> CartDB[(Insert/Update CartItem<br/>customerId, productId<br/>quantity, size, color)]
    CartDB --> CartEvent2[Dispatch cartUpdated]
    CartEvent2 --> UpdateCounter2[Update Badge]
    UpdateCounter2 --> CustomerDashboard
    
    ProductActions -->|Add to Wishlist| WishlistAPI[POST /api/wishlist]
    WishlistAPI --> WishlistDB[(Insert Wishlist<br/>customerId, productId)]
    WishlistDB --> CustomerDashboard
    
    ProductActions -->|Write Review| ReviewAPI[POST /api/reviews]
    ReviewAPI --> ReviewDB[(Insert Review<br/>customerId, productId<br/>rating, comment)]
    ReviewDB --> CustomerDashboard
    
    %% CHECKOUT PROCESS
    CustomerActions -->|Checkout| ViewCartPage[View Cart Page]
    ViewCartPage --> LoadCart[(Query CartItems<br/>Join Products)]
    LoadCart --> CalcTotals[Calculate:<br/>Subtotal<br/>GST 18%<br/>Shipping ₹50 or Free]
    CalcTotals --> ShowCart[Display Cart Summary]
    ShowCart --> ProceedCheckout[Proceed to Checkout]
    
    ProceedCheckout --> AddressStep{Have<br/>Address?}
    AddressStep -->|No| AddressForm[Enter New Address]
    AddressForm --> AddressAPI[POST /api/address]
    AddressAPI --> AddressDBInsert[(Insert Address<br/>customerId<br/>fullName, phone<br/>addressLine1, city, state)]
    AddressDBInsert --> PaymentStep
    
    AddressStep -->|Yes| SelectAddress[Select Saved Address]
    SelectAddress --> AddressDBQuery[(Query Addresses<br/>WHERE customerId)]
    AddressDBQuery --> PaymentStep[Choose Payment Method]
    
    PaymentStep --> PaymentChoice{Payment<br/>Method?}
    PaymentChoice -->|Card/UPI| PaymentIntentAPI[POST /api/payment/create-intent]
    PaymentIntentAPI --> StripeIntent[Create Stripe PaymentIntent]
    StripeIntent --> PlaceOrderBtn[Place Order Button]
    
    PaymentChoice -->|COD| PlaceOrderBtn
    
    %% ORDER TRANSACTION
    PlaceOrderBtn --> OrderAPI[POST /api/orders]
    OrderAPI --> StartTxn[🔒 BEGIN TRANSACTION]
    
    StartTxn --> GenOrderNum[Generate orderNumber<br/>ORD-timestamp-random]
    GenOrderNum --> ValidateStock{All Items<br/>In Stock?}
    ValidateStock -->|No| RollbackStock[ROLLBACK]
    RollbackStock --> OutOfStockErr[400 Out of Stock Error]
    OutOfStockErr --> ShowCart
    
    ValidateStock -->|Yes| InsertOrder[(INSERT Order<br/>customerId, orderNumber<br/>status=PENDING<br/>paymentStatus=PENDING<br/>subtotal, tax, shipping<br/>total, addresses)]
    
    InsertOrder --> LoopItems[For Each Cart Item]
    LoopItems --> InsertOrderItem[(INSERT OrderItem<br/>orderId, productId<br/>name, price, quantity<br/>size, color, image)]
    InsertOrderItem --> UpdateProductStock[(UPDATE Product<br/>SET stock = stock - quantity)]
    UpdateProductStock --> MoreItems{More<br/>Items?}
    MoreItems -->|Yes| LoopItems
    
    MoreItems -->|No| UpdateCustomerMetrics[(UPDATE Customer<br/>totalSpent += total<br/>orderCount += 1<br/>loyaltyPoints += floor total/100)]
    UpdateCustomerMetrics --> ClearCartDB[(DELETE CartItems<br/>WHERE customerId)]
    ClearCartDB --> CommitTxn[✅ COMMIT TRANSACTION]
    
    CommitTxn --> SendOrderEmail[Send Order Confirmation Email]
    SendOrderEmail --> NotifyWarehouse[Notify Warehouse Team]
    NotifyWarehouse --> OrderSuccess[Show Order Success Page<br/>Display orderNumber]
    OrderSuccess --> CustomerDashboard
    
    %% GUEST ORDER (Simplified)
    GuestOrder --> GuestOrderAPI[POST /api/orders]
    GuestOrderAPI --> GuestOrderTxn[Same Transaction Process<br/>as Customer Order]
    GuestOrderTxn --> GuestOrderSuccess[Order Placed<br/>Email Confirmation]
    GuestOrderSuccess --> End1([Guest Session Ends])
    
    %% POST-ORDER ACTIONS
    CustomerActions -->|Track Orders| OrderHistory[View Order History]
    OrderHistory --> OrderHistoryAPI[GET /api/orders]
    OrderHistoryAPI --> OrderHistoryDB[(Query Orders<br/>WHERE customerId<br/>Include OrderItems)]
    OrderHistoryDB --> ShowOrders[Display Order List<br/>Status, Date, Total]
    ShowOrders --> SelectOrderTrack{Select<br/>Order?}
    
    SelectOrderTrack -->|Yes| TrackAPI[GET /api/orders/id]
    TrackAPI --> TrackDB[(Query Order Details<br/>Include Items, Tracking)]
    TrackDB --> ShowTracking[Show:<br/>Order Status Timeline<br/>Tracking Number<br/>Carrier Info<br/>Estimated Delivery]
    ShowTracking --> TrackActions{Action?}
    
    TrackActions -->|Request Return| ReturnForm[Fill Return Request Form]
    ReturnForm --> ReturnAPI[POST /api/returns]
    ReturnAPI --> ReturnDBInsert[(INSERT Return<br/>orderId, customerId<br/>reason, description<br/>items JSON<br/>status=REQUESTED<br/>refundAmount)]
    ReturnDBInsert --> NotifySupport[Notify Customer Support]
    NotifySupport --> ReturnConfirm[Show Return Confirmation]
    ReturnConfirm --> CustomerDashboard
    
    SelectOrderTrack -->|No| CustomerDashboard
    TrackActions -->|Back| CustomerDashboard
    
    %% ADMIN PATH
    UserType -->|Admin Login| AdminLogin[Admin Login Form]
    AdminLogin --> AdminLoginAPI[POST /api/auth/login]
    AdminLoginAPI --> ValidateAdmin{Valid &<br/>Role=ADMIN?}
    ValidateAdmin -->|No| AdminError[401 Unauthorized]
    AdminError --> AdminLogin
    
    ValidateAdmin -->|Yes| QueryAdmin[(Query User<br/>Join Admin Table<br/>Get department, permissions)]
    QueryAdmin --> CheckActive{isActive =<br/>true?}
    CheckActive -->|No| AdminDisabled[403 Admin Disabled]
    CheckActive -->|Yes| GenAdminJWT[Generate JWT<br/>Include:<br/>adminId, department<br/>permissions array]
    GenAdminJWT --> StoreAdminSession[Store Admin Session]
    StoreAdminSession --> AdminDashboard[Admin Dashboard]
    
    AdminDashboard --> CheckDept{Department?}
    
    %% CONTENT TEAM
    CheckDept -->|CONTENT| ContentDash[Content Dashboard]
    ContentDash --> ContentAction{Action?}
    
    ContentAction -->|View Products| ContentViewAPI[GET /api/admin/products]
    ContentViewAPI --> CheckPerm1{Has<br/>products.view?}
    CheckPerm1 -->|No| Forbidden1[403 Forbidden]
    CheckPerm1 -->|Yes| ContentProductQuery[(Query All Products)]
    ContentProductQuery --> ShowContentProducts[Display Product Manager]
    ShowContentProducts --> ContentAction
    
    ContentAction -->|Update Product| ContentUpdateAPI[PATCH /api/admin/products/id]
    ContentUpdateAPI --> CheckPerm2{Has<br/>products.update?}
    CheckPerm2 -->|No| Forbidden2[403 Forbidden]
    CheckPerm2 -->|Yes| UpdateProductDB[(UPDATE Product<br/>name, description<br/>images, price, stock)]
    UpdateProductDB --> LogContent[Log: admin.email + action]
    LogContent --> ContentSuccess[200 Success]
    ContentSuccess --> ContentDash
    
    %% WAREHOUSE TEAM
    CheckDept -->|WAREHOUSE| WarehouseDash[Warehouse Dashboard]
    WarehouseDash --> ViewPendingOrders[View Pending Orders]
    ViewPendingOrders --> WarehouseOrderAPI[GET /api/admin/orders?status=PENDING]
    WarehouseOrderAPI --> CheckPerm3{Has<br/>orders.view?}
    CheckPerm3 -->|No| Forbidden3[403 Forbidden]
    CheckPerm3 -->|Yes| WarehouseOrderQuery[(Query Orders<br/>status=PENDING<br/>Include items, customer)]
    WarehouseOrderQuery --> ShowWarehouseOrders[Display Order Queue]
    
    ShowWarehouseOrders --> SelectWarehouseOrder[Select Order to Process]
    SelectWarehouseOrder --> ProcessOrderAPI[PATCH /api/admin/orders/id/warehouse]
    ProcessOrderAPI --> CheckPerm4{Has<br/>orders.process?}
    CheckPerm4 -->|No| Forbidden4[403 Forbidden]
    CheckPerm4 -->|Yes| VerifyStockAdmin[(Verify Product Stock)]
    VerifyStockAdmin --> StockOK{Stock<br/>Available?}
    StockOK -->|No| StockErrorAdmin[400 Insufficient Stock]
    StockOK -->|Yes| UpdateOrderProcessing[(UPDATE Order<br/>status=PROCESSING<br/>notes=picked_packed)]
    UpdateOrderProcessing --> LogWarehouse[Log: warehouse_admin]
    LogWarehouse --> NotifyShippingTeam[Notify Shipping Team]
    NotifyShippingTeam --> WarehouseDash
    
    %% SHIPPING TEAM
    CheckDept -->|SHIPPING| ShippingDash[Shipping Dashboard]
    ShippingDash --> ViewReadyShip[View Orders Ready to Ship]
    ViewReadyShip --> ShippingOrderAPI[GET /api/admin/orders?status=PROCESSING]
    ShippingOrderAPI --> CheckPerm5{Has<br/>shipping.view?}
    CheckPerm5 -->|No| Forbidden5[403 Forbidden]
    CheckPerm5 -->|Yes| ShippingOrderQuery[(Query Orders<br/>status=PROCESSING)]
    ShippingOrderQuery --> ShowShippingOrders[Display Orders]
    
    ShowShippingOrders --> SelectShipOrder[Select Order]
    SelectShipOrder --> AddTrackingForm[Enter Tracking Info]
    AddTrackingForm --> ShippingUpdateAPI[PATCH /api/admin/orders/id/shipping]
    ShippingUpdateAPI --> CheckPerm6{Has<br/>shipping.update?}
    CheckPerm6 -->|No| Forbidden6[403 Forbidden]
    CheckPerm6 -->|Yes| UpdateShippingDB[(UPDATE Order<br/>trackingNumber<br/>carrier<br/>status=SHIPPED)]
    UpdateShippingDB --> SendTrackingEmail[Email Tracking to Customer]
    SendTrackingEmail --> LogShipping[Log: shipping_admin]
    LogShipping --> ShippingDash
    
    %% CUSTOMER SUPPORT TEAM
    CheckDept -->|CUSTOMER_SUPPORT| SupportDash[Support Dashboard]
    SupportDash --> SupportAction{Action?}
    
    SupportAction -->|View Returns| ViewReturnsAPI[GET /api/admin/returns?status=REQUESTED]
    ViewReturnsAPI --> CheckPerm7{Has<br/>returns.view?}
    CheckPerm7 -->|No| Forbidden7[403 Forbidden]
    CheckPerm7 -->|Yes| ReturnQuery[(Query Returns<br/>status=REQUESTED<br/>Include order, items)]
    ReturnQuery --> ShowReturns[Display Return Requests]
    
    ShowReturns --> ReviewReturnReq[Review Return Request]
    ReviewReturnReq --> ReturnDecision{Approve<br/>or Reject?}
    
    ReturnDecision -->|Approve| ApproveReturnAPI[POST /api/admin/returns/id/approve]
    ApproveReturnAPI --> CheckPerm8{Has<br/>returns.approve?}
    CheckPerm8 -->|No| Forbidden8[403 Forbidden]
    CheckPerm8 -->|Yes| UpdateReturnApprove[(UPDATE Return<br/>status=APPROVED<br/>approvedAt=now)]
    UpdateReturnApprove --> EmailReturnApprove[Email Customer: Approved]
    EmailReturnApprove --> ProcessRefundQ{Process<br/>Refund Now?}
    
    ReturnDecision -->|Reject| RejectReturnAPI[POST /api/admin/returns/id/reject]
    RejectReturnAPI --> UpdateReturnReject[(UPDATE Return<br/>status=REJECTED)]
    UpdateReturnReject --> EmailReturnReject[Email Customer: Rejected]
    EmailReturnReject --> SupportDash
    
    ProcessRefundQ -->|Yes| RefundAPI[POST /api/admin/returns/id/refund]
    RefundAPI --> CheckPerm9{Has<br/>refunds.process?}
    CheckPerm9 -->|No| Forbidden9[403 Forbidden]
    CheckPerm9 -->|Yes| StartRefundTxn[🔒 BEGIN TRANSACTION]
    
    StartRefundTxn --> ProcessGatewayRefund[Process Payment Gateway Refund]
    ProcessGatewayRefund --> GatewaySuccess{Gateway<br/>Success?}
    GatewaySuccess -->|No| RollbackRefund[ROLLBACK]
    RollbackRefund --> RefundError[500 Gateway Error]
    
    GatewaySuccess -->|Yes| UpdateReturnRefunded[(UPDATE Return<br/>status=REFUNDED<br/>refundedAt=now)]
    UpdateReturnRefunded --> UpdateOrderRefunded[(UPDATE Order<br/>paymentStatus=REFUNDED)]
    UpdateOrderRefunded --> RestoreProductStock[(UPDATE Product<br/>stock += quantity<br/>for each returned item)]
    RestoreProductStock --> CommitRefund[✅ COMMIT TRANSACTION]
    CommitRefund --> EmailRefundComplete[Email: Refund Processed]
    EmailRefundComplete --> LogRefund[Log: support_admin + amount]
    LogRefund --> SupportDash
    
    ProcessRefundQ -->|Later| SupportDash
    
    SupportAction -->|View Customer| ViewCustomerAPI[GET /api/admin/customers/id]
    ViewCustomerAPI --> CheckPerm10{Has<br/>customers.view?}
    CheckPerm10 -->|No| Forbidden10[403 Forbidden]
    CheckPerm10 -->|Yes| CustomerProfileQuery[(Query Customer<br/>Include:<br/>orders, addresses<br/>reviews, wishlist)]
    CustomerProfileQuery --> ShowCustomerProfile[Display Customer 360 View]
    ShowCustomerProfile --> SupportDash
    
    %% FINANCE TEAM
    CheckDept -->|FINANCE| FinanceDash[Finance Dashboard]
    FinanceDash --> FinanceAction{Action?}
    
    FinanceAction -->|Revenue Report| RevenueAPI[GET /api/admin/finance/revenue]
    RevenueAPI --> CheckPerm11{Has<br/>analytics.finance?}
    CheckPerm11 -->|No| Forbidden11[403 Forbidden]
    CheckPerm11 -->|Yes| RevenueAgg[(Aggregate Orders<br/>paymentStatus=PAID<br/>_sum total, tax<br/>GROUP BY period)]
    RevenueAgg --> CalcRevenue[Calculate Revenue Metrics]
    CalcRevenue --> ShowRevenueChart[Display Revenue Chart<br/>Daily, Weekly, Monthly]
    ShowRevenueChart --> FinanceDash
    
    FinanceAction -->|Financial Report| FinanceReportAPI[GET /api/admin/finance/report]
    FinanceReportAPI --> CheckPerm12{Has<br/>analytics.finance?}
    CheckPerm12 -->|No| Forbidden12[403 Forbidden]
    CheckPerm12 -->|Yes| MultiQuery[Query Multiple Aggregates]
    MultiQuery --> GetAllMetrics[(Get:<br/>Total Revenue<br/>Total Tax<br/>Total Refunds<br/>Payment Method Split<br/>Order Count)]
    GetAllMetrics --> CalcFinancials[Calculate:<br/>Net Revenue<br/>Gross Profit<br/>Margins]
    CalcFinancials --> ShowFinanceReport[Display Financial Report]
    ShowFinanceReport --> FinanceDash
    
    FinanceAction -->|Export Data| ExportAPI[GET /api/admin/finance/export?format=csv]
    ExportAPI --> CheckPerm13{Has<br/>analytics.export?}
    CheckPerm13 -->|No| Forbidden13[403 Forbidden]
    CheckPerm13 -->|Yes| QueryExportData[(Query Order Data<br/>with Date Range)]
    QueryExportData --> GenerateCSV[Generate CSV File]
    GenerateCSV --> DownloadCSV[Download: financial_report.csv]
    DownloadCSV --> FinanceDash
    
    %% SUPER ADMIN
    CheckDept -->|SUPER_ADMIN| SuperAdminDash[Super Admin Dashboard]
    SuperAdminDash --> SuperAction{Action?}
    SuperAction -->|Manage Admins| AdminMgmt[Admin Management]
    AdminMgmt --> CreateAdminAPI[POST /api/admin/admins]
    CreateAdminAPI --> CreateAdminUser[(Create User role=ADMIN<br/>Create Admin with:<br/>department, permissions)]
    CreateAdminUser --> SuperAdminDash
    
    SuperAction -->|View Analytics| AnalyticsOverview[GET /api/admin/analytics/overview]
    AnalyticsOverview --> AnalyticsQuery[(Query All Metrics:<br/>Orders, Revenue<br/>Customers, Products)]
    AnalyticsQuery --> ShowAnalytics[Display Complete Dashboard]
    ShowAnalytics --> SuperAdminDash
    
    SuperAction -->|System Settings| SystemSettings[Manage System Settings]
    SystemSettings --> SuperAdminDash
    
    %% END STATES
    ProductDetail -->|No| CustomerDashboard
    CustomerActions -->|Logout| Logout1[Clear Session]
    Logout1 --> End2([Session Ended])
    
    Forbidden1 --> AdminDashboard
    Forbidden2 --> AdminDashboard
    Forbidden3 --> AdminDashboard
    Forbidden4 --> AdminDashboard
    Forbidden5 --> AdminDashboard
    Forbidden6 --> AdminDashboard
    Forbidden7 --> AdminDashboard
    Forbidden8 --> AdminDashboard
    Forbidden9 --> AdminDashboard
    Forbidden10 --> AdminDashboard
    Forbidden11 --> AdminDashboard
    Forbidden12 --> AdminDashboard
    Forbidden13 --> AdminDashboard
    
    style Start fill:#e1f5e1
    style End1 fill:#e1f5e1
    style End2 fill:#e1f5e1
    style StartTxn fill:#fff3cd
    style CommitTxn fill:#d4edda
    style StartRefundTxn fill:#fff3cd
    style CommitRefund fill:#d4edda
    style OutOfStockErr fill:#f8d7da
    style RollbackStock fill:#f8d7da
    style RollbackRefund fill:#f8d7da
    style RefundError fill:#f8d7da
    style Forbidden1 fill:#f8d7da
    style Forbidden2 fill:#f8d7da
    style Forbidden3 fill:#f8d7da
    style Forbidden4 fill:#f8d7da
    style Forbidden5 fill:#f8d7da
    style Forbidden6 fill:#f8d7da
    style Forbidden7 fill:#f8d7da
    style Forbidden8 fill:#f8d7da
    style Forbidden9 fill:#f8d7da
    style Forbidden10 fill:#f8d7da
    style Forbidden11 fill:#f8d7da
    style Forbidden12 fill:#f8d7da
    style Forbidden13 fill:#f8d7da
```

## How to View This Flowchart

1. **In VS Code**: Open this file and press `Cmd+Shift+V` (Mac) or `Ctrl+Shift+V` (Windows)
2. **On GitHub**: Push to your repository and view online
3. **Export as Image**: Copy the diagram to https://mermaid.live

## Key Features Shown

✅ **3 User Types**: Guest → Customer → Admin (6 departments)  
✅ **Complete Flows**: Browse → Cart → Checkout → Order → Track → Return  
✅ **Transactions**: Order placement and refund with rollback handling  
✅ **Permission Checks**: Every admin action validates permissions  
✅ **Database Operations**: All CRUD operations with table names  
✅ **Error Handling**: 400, 401, 403, 500 responses  
✅ **Event System**: cartUpdated events for UI sync  
✅ **Notifications**: Email confirmations and team notifications  

This is the complete end-to-end system flow in one visual diagram! 🎯
