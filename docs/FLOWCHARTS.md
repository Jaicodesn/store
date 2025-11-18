# System Flowcharts

Visual flowcharts for all user journeys and system processes.

---

## 1. Multi-Region Request Flow

```mermaid
flowchart TD
    Start([User Request]) --> Middleware[Next.js Middleware]
    Middleware --> CheckCookie{Region Cookie<br/>Exists?}
    
    CheckCookie -->|Yes| UseCookie[Use Cookie Value<br/>vasudha_region]
    CheckCookie -->|No| DetectRegion[Detect Region]
    
    DetectRegion --> CheckGeo{Geo-location<br/>Available?}
    CheckGeo -->|Yes| MapCountry[Map Country to Region:<br/>IN → india<br/>US → us<br/>EU countries → eu]
    CheckGeo -->|No| CheckLang{Accept-Language<br/>Header?}
    
    CheckLang -->|Yes| ParseLang[Parse Language<br/>hi → india<br/>en-US → us<br/>de/fr → eu]
    CheckLang -->|No| UseDefault[Use Default:<br/>india]
    
    MapCountry --> SetRegion[Set Region]
    ParseLang --> SetRegion
    UseDefault --> SetRegion
    UseCookie --> SetRegion
    
    SetRegion --> SetCookie[Set Cookie:<br/>vasudha_region<br/>30 days expiry]
    SetCookie --> SetHeader[Set Header:<br/>x-vasudha-region]
    SetHeader --> RouteType{Request<br/>Type?}
    
    RouteType -->|API| APIRoute[API Route Handler]
    RouteType -->|Page| PageRoute[Page Component]
    
    APIRoute --> GetDBClient[getPrismaClient region]
    GetDBClient --> SelectDB{Select<br/>Database}
    SelectDB -->|india| IndiaDB[(India Database<br/>DATABASE_URL_INDIA)]
    SelectDB -->|us| USDB[(US Database<br/>DATABASE_URL_US)]
    SelectDB -->|eu| EUDB[(EU Database<br/>DATABASE_URL_EU)]
    
    IndiaDB --> ExecuteQuery[Execute Database Query]
    USDB --> ExecuteQuery
    EUDB --> ExecuteQuery
    ExecuteQuery --> ReturnData[Return Region-Specific Data]
    
    PageRoute --> RegionProvider[RegionProvider Context]
    RegionProvider --> UseRegion[useRegion Hook]
    UseRegion --> GetConfig[Get Region Config:<br/>currency, tax, shipping]
    GetConfig --> RenderUI[Render UI with:<br/>₹/$/€ prices<br/>Region-specific content]
    
    style Start fill:#e1f5e1
    style IndiaDB fill:#d1ecf1
    style USDB fill:#d1ecf1
    style EUDB fill:#d1ecf1
    style ReturnData fill:#d4edda
    style RenderUI fill:#d4edda
```

---

## 2. Multi-Region Admin Access Flow

```mermaid
flowchart TD
    Start([Admin Login]) --> LoginAPI[POST /api/auth/admin/login]
    LoginAPI --> ValidateCreds{Valid<br/>Credentials?}
    ValidateCreds -->|No| Unauthorized[401 Unauthorized]
    
    ValidateCreds -->|Yes| QueryAdmin[(Query Admin:<br/>regionAccess<br/>allowedRegions<br/>primaryRegion)]
    QueryAdmin --> GenerateJWT[Generate JWT Token with:<br/>admin.id<br/>permissions[]<br/>regionAccess<br/>allowedRegions[]]
    GenerateJWT --> StoreToken[Store Token in localStorage]
    
    StoreToken --> Dashboard[Admin Dashboard]
    Dashboard --> SelectRegion{Select<br/>Region}
    
    SelectRegion --> CheckAccess{Admin has<br/>region access?}
    
    CheckAccess -->|GLOBAL| AllowAll[✓ Allow All Regions]
    CheckAccess -->|REGIONAL| CheckList{Region in<br/>allowedRegions[]?}
    CheckAccess -->|SINGLE| CheckPrimary{Region =<br/>primaryRegion?}
    
    CheckList -->|Yes| Allow[✓ Allow Access]
    CheckList -->|No| Forbidden1[403 Forbidden]
    CheckPrimary -->|Yes| Allow
    CheckPrimary -->|No| Forbidden2[403 Forbidden]
    
    AllowAll --> Allow
    Allow --> SetRegion[Set Region Cookie]
    SetRegion --> APIRequest[API Request to Region]
    
    APIRequest --> VerifyToken[Verify JWT Token]
    VerifyToken --> ValidToken{Valid<br/>Token?}
    ValidToken -->|No| Unauthorized2[401 Unauthorized]
    
    ValidToken -->|Yes| GetRegion[Get Region from Request]
    GetRegion --> CheckRegionAccess[hasRegionAccess admin, region]
    CheckRegionAccess --> HasAccess{Has Region<br/>Access?}
    
    HasAccess -->|No| Forbidden3[403 Forbidden:<br/>Region Access Denied]
    HasAccess -->|Yes| CheckPermission[Check Permission]
    CheckPermission --> HasPerm{Has Required<br/>Permission?}
    
    HasPerm -->|No| Forbidden4[403 Forbidden:<br/>Insufficient Permissions]
    HasPerm -->|Yes| GetDB[getPrismaClient region]
    GetDB --> ExecuteQuery[Execute on Region DB]
    ExecuteQuery --> AuditLog[Log: admin + region + action]
    AuditLog --> Success[200 Success]
    
    style Start fill:#e1f5e1
    style AllowAll fill:#d4edda
    style Allow fill:#d4edda
    style Success fill:#d4edda
    style Unauthorized fill:#f8d7da
    style Unauthorized2 fill:#f8d7da
    style Forbidden1 fill:#f8d7da
    style Forbidden2 fill:#f8d7da
    style Forbidden3 fill:#f8d7da
    style Forbidden4 fill:#f8d7da
```

---

## 3. Multi-Region Checkout Flow

```mermaid
flowchart TD
    Start([Customer Checkout]) --> GetRegion[Get Region from Cookie]
    GetRegion --> LoadCart[Load Cart Items]
    LoadCart --> ValidateStock{All Items<br/>In Stock?}
    ValidateStock -->|No| OutOfStock[Show Out of Stock Error]
    
    ValidateStock -->|Yes| CalcSubtotal[Calculate Subtotal<br/>from Cart Items]
    CalcSubtotal --> GetAddress[Get Shipping Address]
    GetAddress --> SelectShipping[Select Shipping Method:<br/>standard/express]
    
    SelectShipping --> CalcShipping[Calculate Shipping]
    CalcShipping --> GetWarehouses[getWarehousesForRegion region]
    GetWarehouses --> FindNearest[Find Nearest Warehouse:<br/>Haversine formula]
    FindNearest --> CalcDistance[Calculate Distance km]
    CalcDistance --> ApplyRates{Apply Shipping Rates}
    
    ApplyRates -->|india| IndiaRates[₹30 base + ₹0.50-1.50/km<br/>Free shipping ≥ ₹500]
    ApplyRates -->|us| USRates[$5 base + $0.08-0.15/km<br/>Free shipping ≥ $50]
    ApplyRates -->|eu| EURates[€4 base + €0.07-0.13/km<br/>Free shipping ≥ €40]
    
    IndiaRates --> CheckFree{Meets Free<br/>Shipping?}
    USRates --> CheckFree
    EURates --> CheckFree
    
    CheckFree -->|Yes| ZeroShipping[Shipping = 0]
    CheckFree -->|No| CalcShippingCost[Apply Shipping Cost]
    
    ZeroShipping --> CalcTax[Calculate Tax]
    CalcShippingCost --> CalcTax
    
    CalcTax --> TaxSystem{Tax System}
    TaxSystem -->|india| CalcGST[Calculate GST:<br/>12% or 18% based on price<br/>CGST + SGST or IGST]
    TaxSystem -->|us| CalcSalesTax[Calculate Sales Tax:<br/>0-10% by state]
    TaxSystem -->|eu| CalcVAT[Calculate VAT:<br/>17-27% by country]
    
    CalcGST --> TotalCalc[Calculate Total:<br/>subtotal + shipping + tax]
    CalcSalesTax --> TotalCalc
    CalcVAT --> TotalCalc
    
    TotalCalc --> FormatPrices[Format Prices:<br/>₹ for india<br/>$ for us<br/>€ for eu]
    FormatPrices --> DisplayCheckout[Display Checkout Summary]
    
    DisplayCheckout --> PaymentMethod{Payment<br/>Method}
    PaymentMethod -->|COD| ValidateCOD{COD Available<br/>in Region?}
    PaymentMethod -->|Card/UPI| CreateIntent[Create Payment Intent]
    
    ValidateCOD -->|Yes| PlaceOrder[Place Order]
    ValidateCOD -->|No| CODError[COD Not Available]
    CreateIntent --> PlaceOrder
    
    PlaceOrder --> GetDBClient[getPrismaClient region]
    GetDBClient --> StartTxn[BEGIN TRANSACTION]
    StartTxn --> InsertOrder[(Insert Order in<br/>Region-Specific DB)]
    InsertOrder --> InsertItems[(Insert OrderItems)]
    InsertItems --> UpdateStock[(Update Product.stock)]
    UpdateStock --> UpdateCustomer[(Update Customer Stats)]
    UpdateCustomer --> Commit[COMMIT]
    Commit --> Success[Order Placed Successfully]
    
    style Start fill:#e1f5e1
    style Success fill:#d4edda
    style OutOfStock fill:#f8d7da
    style CODError fill:#f8d7da
    style StartTxn fill:#fff3cd
```

---

## 4. Region Switching Flow

```mermaid
flowchart TD
    Start([User Switches Region]) --> TriggerSwitch[Click Region Selector]
    TriggerSwitch --> SelectNew[Select New Region:<br/>India/US/EU]
    
    SelectNew --> SetCookie[Update Cookie:<br/>vasudha_region=new_region]
    SetCookie --> CheckUserType{User<br/>Type?}
    
    CheckUserType -->|Guest| RefreshPage[Refresh Page]
    CheckUserType -->|Logged In| HasOrders{Has Orders<br/>in Current Region?}
    
    HasOrders -->|Yes| ShowWarning[Show Warning:<br/>You have active orders in X<br/>Switch anyway?]
    ShowWarning --> UserConfirm{User<br/>Confirms?}
    UserConfirm -->|No| CancelSwitch[Cancel Region Switch]
    UserConfirm -->|Yes| ProceedSwitch[Proceed with Switch]
    
    HasOrders -->|No| ProceedSwitch
    
    ProceedSwitch --> ClearCart[Clear Local Cart:<br/>Different region = different products]
    ClearCart --> UpdateRegion[Update Region Context]
    UpdateRegion --> RefetchData[Refetch Data from New Region]
    
    RefetchData --> NewDBClient[getPrismaClient newRegion]
    NewDBClient --> LoadProducts[(Load Products from<br/>New Region Database)]
    LoadProducts --> LoadUserData[(Load User Data from<br/>New Region if exists)]
    LoadUserData --> UpdatePrices[Update All Prices:<br/>Currency + Format]
    
    UpdatePrices --> UpdateTax[Update Tax System:<br/>GST/Sales Tax/VAT]
    UpdateTax --> UpdateShipping[Update Shipping Config:<br/>Warehouses + Rates]
    UpdateShipping --> ReRender[Re-render UI]
    ReRender --> ShowNotification[Show: Region switched to X<br/>Prices now in currency]
    
    RefreshPage --> NewDBClient
    CancelSwitch --> End([Stay in Current Region])
    ShowNotification --> End
    
    style Start fill:#e1f5e1
    style End fill:#d4edda
    style ShowWarning fill:#fff3cd
    style ClearCart fill:#f8d7da
```

---

## 5. Guest User Journey

```mermaid
flowchart TD
    Start([Guest Visits Website]) --> Browse[Browse Products]
    Browse --> ViewProduct[View Product Details]
    ViewProduct --> |Query| ProductDB[(Product Table)]
    ProductDB --> DisplayProduct[Display: Images, Price, Stock]
    
    DisplayProduct --> AddCart{Add to Cart?}
    AddCart -->|Yes| LocalStorage[Store in localStorage<br/>vasudha_cart]
    AddCart -->|No| Browse
    LocalStorage --> MoreShopping{Continue Shopping?}
    MoreShopping -->|Yes| Browse
    MoreShopping -->|No| Checkout[Go to Checkout]
    
    Checkout --> GuestDecision{Checkout Option?}
    
    GuestDecision -->|Continue as Guest| GuestAPI[POST /api/auth/guest]
    GuestAPI --> CreateUser[Create User<br/>role=GUEST<br/>password=null]
    CreateUser --> CreateCustomer[Create Customer<br/>isGuest=true<br/>guestExpiry=7days]
    CreateCustomer --> GuestJWT[Return JWT Token<br/>24h expiry]
    GuestJWT --> PlaceOrder[Place Order]
    
    GuestDecision -->|Sign Up| SignupAPI[POST /api/auth/signup]
    SignupAPI --> CreateRegUser[Create User<br/>role=CUSTOMER]
    CreateRegUser --> CreateRegCustomer[Create Customer<br/>isGuest=false]
    CreateRegCustomer --> MigrateCart[Migrate Cart<br/>localStorage → DB]
    MigrateCart --> RegJWT[Return JWT + User Data]
    RegJWT --> PlaceOrder
    
    PlaceOrder --> CreateOrder[Create Order Record]
    CreateOrder --> OrderItems[Create OrderItems]
    OrderItems --> UpdateStock[Update Product Stock]
    UpdateStock --> EmailConf[Send Email Confirmation]
    EmailConf --> End([Order Completed])
    
    style Start fill:#e1f5e1
    style End fill:#e1f5e1
    style LocalStorage fill:#fff3cd
    style ProductDB fill:#d1ecf1
    style CreateOrder fill:#f8d7da
```

---

## 6. Customer Full Journey

```mermaid
flowchart TD
    Start([Customer Login]) --> LoginAPI[POST /api/auth/login]
    LoginAPI --> ValidateUser{Valid<br/>Credentials?}
    ValidateUser -->|No| LoginFail[Return 401 Error]
    LoginFail --> Start
    
    ValidateUser -->|Yes| QueryUser[(Query User + Customer)]
    QueryUser --> CheckRole{Role =<br/>CUSTOMER?}
    CheckRole -->|No| LoginFail
    CheckRole -->|Yes| GenerateJWT[Generate JWT Token<br/>+ Customer Data]
    GenerateJWT --> StoreLocal[Store in localStorage<br/>vasudha_token<br/>vasudha_user]
    
    StoreLocal --> Dashboard[Customer Dashboard]
    
    Dashboard --> Action{Choose Action}
    
    Action -->|Browse| BrowseProducts[Browse Products]
    BrowseProducts --> ProductQuery[(Query Products<br/>Filter by category)]
    ProductQuery --> DisplayProducts[Display Products]
    DisplayProducts --> AddToCart[Add to Cart]
    AddToCart --> CartStore[Store in localStorage<br/>+ dispatch cartUpdated]
    CartStore --> Dashboard
    
    Action -->|Wishlist| AddWishlist[Add to Wishlist]
    AddWishlist --> WishlistAPI[POST /api/wishlist]
    WishlistAPI --> WishlistDB[(Insert into<br/>Wishlist table)]
    WishlistDB --> Dashboard
    
    Action -->|Review| WriteReview[Write Review]
    WriteReview --> ReviewAPI[POST /api/reviews]
    ReviewAPI --> ReviewDB[(Insert into<br/>Review table)]
    ReviewDB --> Dashboard
    
    Action -->|Checkout| CheckoutFlow[Checkout Process]
    
    CheckoutFlow --> ViewCart[View Cart]
    ViewCart --> Calculate[Calculate:<br/>Subtotal + GST 18%<br/>+ Shipping]
    Calculate --> SelectAddr{Have<br/>Address?}
    
    SelectAddr -->|No| AddAddress[Add New Address]
    AddAddress --> AddressAPI[POST /api/address]
    AddressAPI --> AddressDB[(Insert into<br/>Address table)]
    AddressDB --> PaymentMethod
    
    SelectAddr -->|Yes| SelectExisting[Select Existing Address]
    SelectExisting --> AddressQuery[(Query Addresses)]
    AddressQuery --> PaymentMethod[Choose Payment Method]
    
    PaymentMethod --> PaymentType{Payment<br/>Type?}
    PaymentType -->|Card/UPI| CreateIntent[POST /api/payment/create-intent]
    PaymentType -->|COD| DirectOrder[Skip Payment Intent]
    
    CreateIntent --> PlaceOrder[Place Order]
    DirectOrder --> PlaceOrder
    
    PlaceOrder --> Transaction[Start Transaction]
    Transaction --> InsertOrder[(Insert Order)]
    InsertOrder --> InsertItems[(Insert OrderItems)]
    InsertItems --> UpdateProdStock[(Update Product.stock)]
    UpdateProdStock --> UpdateCustomer[(Update Customer:<br/>totalSpent<br/>orderCount<br/>loyaltyPoints)]
    UpdateCustomer --> ClearCart[(Clear CartItems)]
    ClearCart --> CommitTxn[Commit Transaction]
    CommitTxn --> SendEmail[Send Order Confirmation]
    SendEmail --> OrderPlaced[Order Placed Successfully]
    
    OrderPlaced --> PostOrder{Post-Order<br/>Action}
    
    PostOrder -->|Track| TrackOrder[Track Order Status]
    TrackOrder --> OrderAPI[GET /api/orders/id]
    OrderAPI --> OrderQuery[(Query Order<br/>+ OrderItems)]
    OrderQuery --> ShowStatus[Show: Status<br/>Tracking Number<br/>Carrier]
    
    PostOrder -->|Return| RequestReturn[Request Return]
    RequestReturn --> ReturnAPI[POST /api/returns]
    ReturnAPI --> ReturnDB[(Insert into<br/>Return table<br/>status=REQUESTED)]
    ReturnDB --> NotifyAdmin[Notify Admin]
    
    PostOrder -->|History| ViewHistory[View Order History]
    ViewHistory --> HistoryQuery[(Query Orders<br/>by customerId)]
    HistoryQuery --> DisplayHistory[Display Order List]
    
    style Start fill:#e1f5e1
    style Transaction fill:#fff3cd
    style OrderPlaced fill:#d4edda
```

---

## 7. Admin Department Workflows

### A. Content Team

```mermaid
flowchart TD
    Start([Content Admin Login]) --> Auth[JWT with permissions:<br/>products.view<br/>products.create<br/>products.update<br/>products.delete<br/>products.inventory]
    Auth --> Dashboard[Content Dashboard]
    
    Dashboard --> Action{Choose Action}
    
    Action -->|View Products| ViewAPI[GET /api/admin/products]
    ViewAPI --> CheckPerm1{Has<br/>products.view?}
    CheckPerm1 -->|No| Forbidden1[403 Forbidden]
    CheckPerm1 -->|Yes| QueryProducts[(Query All Products<br/>Filter by category, stock)]
    QueryProducts --> DisplayList[Display Product List]
    
    Action -->|View Single Product| GetAPI[GET /api/admin/products/id]
    GetAPI --> CheckPerm2{Has<br/>products.view?}
    CheckPerm2 -->|No| Forbidden2[403 Forbidden]
    CheckPerm2 -->|Yes| GetProduct[(Query Product Details<br/>Include reviews, orders)]
    GetProduct --> DisplayDetail[Display Product Details]
    
    Action -->|Create Product| CreateFlow[Create New Product]
    CreateFlow --> CreateAPI[POST /api/admin/products]
    CreateAPI --> CheckPerm3{Has<br/>products.create?}
    CheckPerm3 -->|No| Forbidden3[403 Forbidden]
    CheckPerm3 -->|Yes| ValidateCreate[Validate Required Fields:<br/>name, price, SKU, etc.]
    ValidateCreate --> CheckSKU{SKU<br/>Unique?}
    CheckSKU -->|No| SKUError[409 SKU Already Exists]
    CheckSKU -->|Yes| CreateDB[(INSERT Product:<br/>all fields)]
    CreateDB --> Success1[201 Created]
    
    Action -->|Update Product| UpdateFlow[Update Product]
    UpdateFlow --> UpdateAPI[PATCH /api/admin/products/id]
    UpdateAPI --> CheckPerm4{Has<br/>products.update?}
    CheckPerm4 -->|No| Forbidden4[403 Forbidden]
    CheckPerm4 -->|Yes| ValidateUpdate[Validate Input]
    ValidateUpdate --> CheckInvFields{Updating<br/>stock fields?}
    CheckInvFields -->|Yes| CheckInvPerm{Has<br/>products.inventory?}
    CheckInvPerm -->|No| Forbidden5[403 No Inventory Permission]
    CheckInvPerm -->|Yes| UpdateDB[(UPDATE Product:<br/>name, description<br/>images, price, stock)]
    CheckInvFields -->|No| UpdateDB
    UpdateDB --> Success2[200 Success]
    
    Action -->|Delete Product| DeleteFlow[Delete Product]
    DeleteFlow --> DeleteAPI[DELETE /api/admin/products/id]
    DeleteAPI --> CheckPerm5{Has<br/>products.delete?}
    CheckPerm5 -->|No| Forbidden6[403 Forbidden]
    CheckPerm5 -->|Yes| CheckOrders{Product has<br/>orders?}
    CheckOrders -->|Yes| DeleteError[400 Cannot Delete:<br/>Product has orders]
    CheckOrders -->|No| DeleteDB[(DELETE Product<br/>Cascade: reviews, cart)]
    DeleteDB --> Success3[200 Deleted]
    
    Action -->|Manage Inventory| InvFlow[Update Inventory Only]
    InvFlow --> InvAPI[PATCH /api/admin/products/id]
    InvAPI --> CheckPerm6{Has<br/>products.inventory?}
    CheckPerm6 -->|No| Forbidden7[403 Forbidden]
    CheckPerm6 -->|Yes| UpdateInv[(UPDATE:<br/>stock, lowStockAlert)]
    UpdateInv --> Success4[200 Success]
    
    style Start fill:#e1f5e1
    style Forbidden1 fill:#f8d7da
    style Forbidden2 fill:#f8d7da
    style Forbidden3 fill:#f8d7da
    style Forbidden4 fill:#f8d7da
    style Forbidden5 fill:#f8d7da
    style Forbidden6 fill:#f8d7da
    style Forbidden7 fill:#f8d7da
    style SKUError fill:#f8d7da
    style DeleteError fill:#f8d7da
    style Success1 fill:#d4edda
    style Success2 fill:#d4edda
    style Success3 fill:#d4edda
    style Success4 fill:#d4edda
```

### B. Warehouse Team

```mermaid
flowchart TD
    Start([Warehouse Admin Login]) --> Auth[JWT with permissions:<br/>orders.process<br/>orders.view]
    Auth --> Dashboard[Warehouse Dashboard]
    
    Dashboard --> ViewOrders[View Pending Orders]
    ViewOrders --> OrderAPI[GET /api/admin/orders?status=PENDING]
    OrderAPI --> CheckPerm1{Has<br/>orders.view?}
    CheckPerm1 -->|No| Forbidden[403 Forbidden]
    CheckPerm1 -->|Yes| QueryOrders[(Query Orders:<br/>status=PENDING<br/>include items + customer)]
    QueryOrders --> DisplayOrders[Display Order List]
    
    DisplayOrders --> SelectOrder[Select Order to Process]
    SelectOrder --> ProcessAPI[PATCH /api/admin/orders/id/warehouse]
    ProcessAPI --> CheckPerm2{Has<br/>orders.process?}
    CheckPerm2 -->|No| Forbidden2[403 Forbidden]
    
    CheckPerm2 -->|Yes| VerifyStock[Verify Stock Availability]
    VerifyStock --> StockQuery[(Query Product.stock<br/>for all items)]
    StockQuery --> StockCheck{Stock<br/>Available?}
    StockCheck -->|No| StockError[Return 400:<br/>Insufficient Stock]
    
    StockCheck -->|Yes| PickPack[Pick & Pack Items]
    PickPack --> UpdateStatus[(Update Order:<br/>status=PROCESSING<br/>notes=picked_packed)]
    UpdateStatus --> AuditLog[Log Action:<br/>warehouse_admin + time]
    AuditLog --> NotifyShipping[Notify Shipping Team]
    NotifyShipping --> Success[200 Success]
    
    Success --> ReadyToShip{Mark Ready<br/>to Ship?}
    ReadyToShip -->|Yes| StatusAPI[PATCH /api/admin/orders/id/status]
    StatusAPI --> CheckPerm3{Has<br/>orders.update_status?}
    CheckPerm3 -->|No| Forbidden3[403 Forbidden]
    CheckPerm3 -->|Yes| UpdateReady[(Update:<br/>status=PROCESSING)]
    UpdateReady --> Success2[200 Success]
    
    ReadyToShip -->|No| Dashboard
    
    style Start fill:#e1f5e1
    style Forbidden fill:#f8d7da
    style Forbidden2 fill:#f8d7da
    style Forbidden3 fill:#f8d7da
    style StockError fill:#f8d7da
    style Success fill:#d4edda
    style Success2 fill:#d4edda
```

### C. Shipping Team

```mermaid
flowchart TD
    Start([Shipping Admin Login]) --> Auth[JWT with permissions:<br/>shipping.update<br/>shipping.dispatch]
    Auth --> Dashboard[Shipping Dashboard]
    
    Dashboard --> ViewReady[View Orders Ready to Ship]
    ViewReady --> OrderAPI[GET /api/admin/orders?status=PROCESSING]
    OrderAPI --> CheckPerm1{Has<br/>shipping.view?}
    CheckPerm1 -->|No| Forbidden[403 Forbidden]
    CheckPerm1 -->|Yes| QueryOrders[(Query Orders:<br/>status=PROCESSING<br/>include customer)]
    QueryOrders --> DisplayOrders[Display Orders]
    
    DisplayOrders --> SelectOrder[Select Order]
    SelectOrder --> AddTracking[Add Tracking Info]
    AddTracking --> ShipAPI[PATCH /api/admin/orders/id/shipping]
    ShipAPI --> CheckPerm2{Has<br/>shipping.update?}
    CheckPerm2 -->|No| Forbidden2[403 Forbidden]
    
    CheckPerm2 -->|Yes| ValidateInput[Validate:<br/>trackingNumber<br/>carrier]
    ValidateInput --> UpdateShipping[(Update Order:<br/>trackingNumber<br/>carrier<br/>status=SHIPPED)]
    UpdateShipping --> SendEmail[Send Tracking Email<br/>to Customer]
    SendEmail --> AuditLog[Log Action:<br/>shipping_admin + time]
    AuditLog --> Success[200 Success]
    
    Success --> MoreOrders{Process<br/>More Orders?}
    MoreOrders -->|Yes| Dashboard
    MoreOrders -->|No| DeliveryUpdate[Update Delivery Status]
    
    DeliveryUpdate --> DeliveryAPI[PATCH /api/admin/orders/id/status]
    DeliveryAPI --> CheckPerm3{Has<br/>shipping.update?}
    CheckPerm3 -->|No| Forbidden3[403 Forbidden]
    CheckPerm3 -->|Yes| MarkDelivered[(Update:<br/>status=DELIVERED)]
    MarkDelivered --> SendDeliveryEmail[Send Delivery Confirmation]
    SendDeliveryEmail --> Success2[200 Success]
    Success2 --> End([Done])
    
    style Start fill:#e1f5e1
    style End fill:#e1f5e1
    style Forbidden fill:#f8d7da
    style Forbidden2 fill:#f8d7da
    style Forbidden3 fill:#f8d7da
    style Success fill:#d4edda
    style Success2 fill:#d4edda
```

### D. Customer Support Team

```mermaid
flowchart TD
    Start([Support Admin Login]) --> Auth[JWT with permissions:<br/>returns.approve<br/>refunds.process<br/>tickets.reply]
    Auth --> Dashboard[Support Dashboard]
    
    Dashboard --> Action{Choose Action}
    
    Action -->|View Returns| ViewReturns[View Return Requests]
    ViewReturns --> ReturnAPI[GET /api/admin/returns?status=REQUESTED]
    ReturnAPI --> CheckPerm1{Has<br/>returns.view?}
    CheckPerm1 -->|No| Forbidden1[403 Forbidden]
    CheckPerm1 -->|Yes| QueryReturns[(Query Returns:<br/>include order + items)]
    QueryReturns --> DisplayReturns[Display Return List]
    
    DisplayReturns --> ReviewReturn[Review Return Request]
    ReviewReturn --> Decision{Approve<br/>or Reject?}
    
    Decision -->|Approve| ApproveAPI[POST /api/admin/returns/id/approve]
    ApproveAPI --> CheckPerm2{Has<br/>returns.approve?}
    CheckPerm2 -->|No| Forbidden2[403 Forbidden]
    CheckPerm2 -->|Yes| UpdateApprove[(Update Return:<br/>status=APPROVED<br/>approvedAt=now)]
    UpdateApprove --> EmailApprove[Email Customer:<br/>Return Approved]
    EmailApprove --> ProcessRefund[Process Refund?]
    
    Decision -->|Reject| RejectAPI[POST /api/admin/returns/id/reject]
    RejectAPI --> CheckPerm3{Has<br/>returns.reject?}
    CheckPerm3 -->|No| Forbidden3[403 Forbidden]
    CheckPerm3 -->|Yes| UpdateReject[(Update Return:<br/>status=REJECTED)]
    UpdateReject --> EmailReject[Email Customer:<br/>Return Rejected]
    EmailReject --> Dashboard
    
    ProcessRefund --> RefundAPI[POST /api/admin/returns/id/refund]
    RefundAPI --> CheckPerm4{Has<br/>refunds.process?}
    CheckPerm4 -->|No| Forbidden4[403 Forbidden]
    CheckPerm4 -->|Yes| StartTxn[Start Transaction]
    
    StartTxn --> PaymentGateway[Process Payment<br/>Gateway Refund]
    PaymentGateway --> UpdateReturn[(Update Return:<br/>status=REFUNDED<br/>refundedAt=now)]
    UpdateReturn --> UpdateOrder[(Update Order:<br/>paymentStatus=REFUNDED)]
    UpdateOrder --> RestoreStock[(Update Product:<br/>stock += quantity)]
    RestoreStock --> CommitTxn[Commit Transaction]
    CommitTxn --> EmailRefund[Email Customer:<br/>Refund Processed]
    EmailRefund --> Success[200 Success]
    
    Action -->|View Customer| CustomerAPI[GET /api/admin/customers/id]
    CustomerAPI --> CheckPerm5{Has<br/>customers.view?}
    CheckPerm5 -->|No| Forbidden5[403 Forbidden]
    CheckPerm5 -->|Yes| QueryCustomer[(Query Customer:<br/>include orders<br/>addresses, reviews)]
    QueryCustomer --> DisplayProfile[Display Customer Profile]
    
    style Start fill:#e1f5e1
    style Forbidden1 fill:#f8d7da
    style Forbidden2 fill:#f8d7da
    style Forbidden3 fill:#f8d7da
    style Forbidden4 fill:#f8d7da
    style Forbidden5 fill:#f8d7da
    style Success fill:#d4edda
    style StartTxn fill:#fff3cd
```

### E. Finance Team

```mermaid
flowchart TD
    Start([Finance Admin Login]) --> Auth[JWT with permissions:<br/>analytics.finance<br/>analytics.export]
    Auth --> Dashboard[Finance Dashboard]
    
    Dashboard --> Action{Choose Action}
    
    Action -->|Revenue Report| RevenueAPI[GET /api/admin/finance/revenue?period=monthly]
    RevenueAPI --> CheckPerm1{Has<br/>analytics.finance?}
    CheckPerm1 -->|No| Forbidden1[403 Forbidden]
    CheckPerm1 -->|Yes| AggregateRevenue[(Aggregate Orders:<br/>paymentStatus=PAID<br/>_sum total)]
    AggregateRevenue --> CalcRevenue[Calculate:<br/>Total Revenue<br/>by Period]
    CalcRevenue --> DisplayRevenue[Display Revenue Chart]
    
    Action -->|Financial Report| ReportAPI[GET /api/admin/finance/report?start=date&end=date]
    ReportAPI --> CheckPerm2{Has<br/>analytics.finance?}
    CheckPerm2 -->|No| Forbidden2[403 Forbidden]
    CheckPerm2 -->|Yes| QueryData[Query Multiple Tables]
    
    QueryData --> GetRevenue[(Get Total Revenue<br/>Order._sum.total)]
    GetRevenue --> GetTax[(Get Total Tax<br/>Order._sum.tax)]
    GetTax --> GetRefunds[(Get Total Refunds<br/>Return._sum.refundAmount)]
    GetRefunds --> GetPayments[(Get Payment Methods<br/>Order.groupBy paymentMethod)]
    GetPayments --> Calculate[Calculate:<br/>Net Revenue<br/>Profit Margins<br/>Order Count]
    Calculate --> DisplayReport[Display Financial Report]
    
    Action -->|Export Data| ExportAPI[GET /api/admin/finance/export?format=csv]
    ExportAPI --> CheckPerm3{Has<br/>analytics.export?}
    CheckPerm3 -->|No| Forbidden3[403 Forbidden]
    CheckPerm3 -->|Yes| QueryExport[(Query Order Data<br/>with filters)]
    QueryExport --> GenerateCSV[Generate CSV File]
    GenerateCSV --> Download[Download:<br/>financial_report.csv]
    
    Action -->|Sales Analytics| SalesAPI[GET /api/admin/finance/sales]
    SalesAPI --> CheckPerm4{Has<br/>analytics.view?}
    CheckPerm4 -->|No| Forbidden4[403 Forbidden]
    CheckPerm4 -->|Yes| AggregateSales[(Aggregate:<br/>Total Sales<br/>Order Count<br/>Average Order Value)]
    AggregateSales --> DisplaySales[Display Sales Metrics]
    
    style Start fill:#e1f5e1
    style Forbidden1 fill:#f8d7da
    style Forbidden2 fill:#f8d7da
    style Forbidden3 fill:#f8d7da
    style Forbidden4 fill:#f8d7da
    style Download fill:#d4edda
```

---

## 8. Permission Verification Flow

```mermaid
flowchart TD
    Start([Admin API Request]) --> ExtractJWT[Extract JWT from<br/>Authorization: Bearer token]
    ExtractJWT --> VerifySignature{Valid JWT<br/>Signature?}
    VerifySignature -->|No| Unauthorized[401 Unauthorized]
    
    VerifySignature -->|Yes| DecodeToken[Decode JWT Token]
    DecodeToken --> CheckRole{Role =<br/>ADMIN?}
    CheckRole -->|No| Unauthorized2[401 Unauthorized]
    
    CheckRole -->|Yes| GetPerms[Extract:<br/>admin.permissions array]
    GetPerms --> CheckActive{Admin<br/>isActive?}
    CheckActive -->|No| Forbidden1[403 Forbidden:<br/>Admin Disabled]
    
    CheckActive -->|Yes| RequiredPerm[Get Required Permission<br/>from Route Config]
    RequiredPerm --> HasWildcard{Has '*'<br/>permission?}
    HasWildcard -->|Yes| Allow[✓ Allow Access]
    
    HasWildcard -->|No| ExactMatch{Exact<br/>Match?}
    ExactMatch -->|Yes| Allow
    
    ExactMatch -->|No| CategoryWildcard{Has category.*<br/>wildcard?}
    CategoryWildcard -->|Yes| Allow
    
    CategoryWildcard -->|No| Forbidden2[403 Forbidden:<br/>Insufficient Permissions]
    
    Allow --> ExecuteDB[Execute Database Operation]
    ExecuteDB --> AuditLog[Log Action:<br/>admin.email<br/>timestamp<br/>action<br/>resource]
    AuditLog --> Success[200 Success Response]
    Success --> End([Complete])
    
    Unauthorized --> End
    Unauthorized2 --> End
    Forbidden1 --> End
    Forbidden2 --> End
    
    style Start fill:#e1f5e1
    style End fill:#e1f5e1
    style Allow fill:#d4edda
    style Success fill:#d4edda
    style Unauthorized fill:#f8d7da
    style Unauthorized2 fill:#f8d7da
    style Forbidden1 fill:#f8d7da
    style Forbidden2 fill:#f8d7da
```

---

## 9. Order Placement Transaction

```mermaid
flowchart TD
    Start([Place Order Request]) --> ValidateCart{Cart<br/>Valid?}
    ValidateCart -->|No| Error1[400 Bad Request]
    
    ValidateCart -->|Yes| ValidateAddr{Address<br/>Valid?}
    ValidateAddr -->|No| Error2[400 Bad Request]
    
    ValidateAddr -->|Yes| StartTxn[BEGIN TRANSACTION]
    StartTxn --> GenOrderNum[Generate orderNumber<br/>ORD-timestamp-random]
    GenOrderNum --> CalcTotals[Calculate:<br/>subtotal, tax 18%<br/>shipping, total]
    
    CalcTotals --> CreateOrder[(INSERT Order:<br/>customerId<br/>orderNumber<br/>status=PENDING<br/>paymentStatus<br/>totals<br/>addresses)]
    
    CreateOrder --> CheckStock{All Items<br/>In Stock?}
    CheckStock -->|No| Rollback1[ROLLBACK]
    Rollback1 --> Error3[400 Out of Stock]
    
    CheckStock -->|Yes| CreateItems[Loop Through Cart Items]
    CreateItems --> InsertItem[(INSERT OrderItem:<br/>orderId<br/>productId<br/>name, price<br/>quantity, size, color)]
    InsertItem --> UpdateStock[(UPDATE Product:<br/>stock = stock - quantity)]
    UpdateStock --> MoreItems{More<br/>Items?}
    MoreItems -->|Yes| CreateItems
    
    MoreItems -->|No| UpdateCustomer[(UPDATE Customer:<br/>totalSpent += total<br/>orderCount += 1<br/>loyaltyPoints += points)]
    
    UpdateCustomer --> ClearCart[(DELETE CartItems<br/>WHERE customerId)]
    ClearCart --> ValidateTxn{Transaction<br/>Success?}
    ValidateTxn -->|No| Rollback2[ROLLBACK]
    Rollback2 --> Error4[500 Database Error]
    
    ValidateTxn -->|Yes| Commit[COMMIT TRANSACTION]
    Commit --> SendEmail[Send Order Confirmation<br/>Email to Customer]
    SendEmail --> NotifyAdmin[Notify Warehouse Team]
    NotifyAdmin --> Success[200 Success:<br/>Return order details]
    Success --> End([Order Placed])
    
    style Start fill:#e1f5e1
    style End fill:#d4edda
    style StartTxn fill:#fff3cd
    style Commit fill:#d4edda
    style Error1 fill:#f8d7da
    style Error2 fill:#f8d7da
    style Error3 fill:#f8d7da
    style Error4 fill:#f8d7da
    style Rollback1 fill:#f8d7da
    style Rollback2 fill:#f8d7da
```

---

## 10. Refund Process Transaction

```mermaid
flowchart TD
    Start([Refund Request]) --> ValidateReturn{Return<br/>Approved?}
    ValidateReturn -->|No| Error1[400 Return Not Approved]
    
    ValidateReturn -->|Yes| CheckPerm{Has<br/>refunds.process?}
    CheckPerm -->|No| Forbidden[403 Forbidden]
    
    CheckPerm -->|Yes| StartTxn[BEGIN TRANSACTION]
    StartTxn --> ProcessGateway[Process Payment Gateway Refund]
    ProcessGateway --> GatewaySuccess{Gateway<br/>Success?}
    GatewaySuccess -->|No| Rollback1[ROLLBACK]
    Rollback1 --> Error2[500 Payment Gateway Error]
    
    GatewaySuccess -->|Yes| UpdateReturn[(UPDATE Return:<br/>status=REFUNDED<br/>refundedAt=now)]
    UpdateReturn --> UpdateOrder[(UPDATE Order:<br/>paymentStatus=REFUNDED)]
    UpdateOrder --> GetItems[Get Return Items<br/>from JSON]
    
    GetItems --> RestoreLoop[Loop Through Items]
    RestoreLoop --> RestoreStock[(UPDATE Product:<br/>stock += quantity<br/>WHERE productId)]
    RestoreStock --> MoreItems{More<br/>Items?}
    MoreItems -->|Yes| RestoreLoop
    
    MoreItems -->|No| ValidateTxn{Transaction<br/>Valid?}
    ValidateTxn -->|No| Rollback2[ROLLBACK]
    Rollback2 --> Error3[500 Database Error]
    
    ValidateTxn -->|Yes| Commit[COMMIT TRANSACTION]
    Commit --> AuditLog[Log Action:<br/>admin.email<br/>refund amount<br/>timestamp]
    AuditLog --> SendEmail[Send Refund Confirmation<br/>Email to Customer]
    SendEmail --> Success[200 Success:<br/>Refund Processed]
    Success --> End([Refund Complete])
    
    style Start fill:#e1f5e1
    style End fill:#d4edda
    style StartTxn fill:#fff3cd
    style Commit fill:#d4edda
    style Error1 fill:#f8d7da
    style Error2 fill:#f8d7da
    style Error3 fill:#f8d7da
    style Forbidden fill:#f8d7da
    style Rollback1 fill:#f8d7da
    style Rollback2 fill:#f8d7da
```

---

## 11. Database Relationships Diagram

```mermaid
erDiagram
    USER ||--o| CUSTOMER : "has"
    USER ||--o| ADMIN : "has"
    
    CUSTOMER ||--o{ ORDER : "places"
    CUSTOMER ||--o{ CART_ITEM : "has"
    CUSTOMER ||--o{ WISHLIST : "has"
    CUSTOMER ||--o{ REVIEW : "writes"
    CUSTOMER ||--o{ ADDRESS : "has"
    CUSTOMER ||--o| USER_PREFERENCE : "has"
    
    ORDER ||--o{ ORDER_ITEM : "contains"
    ORDER ||--o{ RETURN : "has"
    
    PRODUCT ||--o{ ORDER_ITEM : "in"
    PRODUCT ||--o{ CART_ITEM : "in"
    PRODUCT ||--o{ WISHLIST : "in"
    PRODUCT ||--o{ REVIEW : "has"
    
    USER {
        string id PK
        string email UK
        string password
        enum role
        boolean isActive
    }
    
    CUSTOMER {
        string id PK
        string userId FK
        string name
        string phone
        boolean isGuest
        int loyaltyPoints
        float totalSpent
        int orderCount
    }
    
    ADMIN {
        string id PK
        string userId FK
        string name
        enum department
        array permissions
        boolean isActive
    }
    
    PRODUCT {
        string id PK
        string name
        float price
        int stock
        array images
        string category
    }
    
    ORDER {
        string id PK
        string orderNumber UK
        string customerId FK
        enum status
        enum paymentStatus
        float total
        json shippingAddress
    }
    
    ORDER_ITEM {
        string id PK
        string orderId FK
        string productId FK
        int quantity
        float price
    }
    
    CART_ITEM {
        string id PK
        string customerId FK
        string productId FK
        int quantity
    }
    
    WISHLIST {
        string id PK
        string customerId FK
        string productId FK
    }
    
    REVIEW {
        string id PK
        string customerId FK
        string productId FK
        int rating
        string comment
    }
    
    RETURN {
        string id PK
        string orderId FK
        enum status
        float refundAmount
    }
```

---

## 12. Multi-Region Database Architecture

```mermaid
flowchart TB
    subgraph Client["Client Layer"]
        Browser[Web Browser]
        Mobile[Mobile App]
    end
    
    subgraph Middleware["Next.js Middleware"]
        RegionDetect[Region Detection:<br/>1. Cookie<br/>2. Geo-location<br/>3. Accept-Language<br/>4. Default india]
    end
    
    Browser --> RegionDetect
    Mobile --> RegionDetect
    
    subgraph AppLayer["Application Layer"]
        APIRoutes[API Routes]
        PageComponents[Page Components]
        RegionProvider[RegionProvider Context]
        
        PageComponents --> RegionProvider
    end
    
    RegionDetect --> APIRoutes
    RegionDetect --> PageComponents
    
    subgraph DBManager["Database Manager lib/prisma.ts"]
        GetClient[getPrismaClient region]
        IndiaClient[prismaIndia]
        USClient[prismaUS]
        EUClient[prismaEU]
        
        GetClient --> IndiaClient
        GetClient --> USClient
        GetClient --> EUClient
    end
    
    APIRoutes --> GetClient
    
    subgraph IndiaDC["India Database Neon US-East"]
        IndiaDB[(vasudha_india<br/><br/>Products with ₹ prices<br/>Customers in India<br/>Orders in INR<br/>GST tax records)]
    end
    
    subgraph USDC["US Database Neon US-West"]
        USDB[(vasudha_us<br/><br/>Products with $ prices<br/>Customers in US<br/>Orders in USD<br/>Sales Tax records)]
    end
    
    subgraph EUDC["EU Database Neon Europe"]
        EUDB[(vasudha_eu<br/><br/>Products with € prices<br/>Customers in EU<br/>Orders in EUR<br/>VAT records)]
    end
    
    IndiaClient -.->|DATABASE_URL_INDIA| IndiaDB
    USClient -.->|DATABASE_URL_US| USDB
    EUClient -.->|DATABASE_URL_EU| EUDB
    
    subgraph BusinessLogic["Business Logic Layer"]
        TaxCalc[lib/tax.ts<br/>GST/Sales Tax/VAT]
        ShippingCalc[lib/shipping.ts<br/>Region Warehouses]
        CartLogic[lib/cart.ts<br/>Currency Formatting]
        CheckoutLogic[lib/checkout.ts<br/>Complete Calculation]
    end
    
    RegionProvider --> TaxCalc
    RegionProvider --> ShippingCalc
    RegionProvider --> CartLogic
    RegionProvider --> CheckoutLogic
    
    subgraph RegionConfig["Region Configuration lib/regions.ts"]
        IndiaConfig["India Config:<br/>INR ₹<br/>GST 12%/18%<br/>3 warehouses<br/>Razorpay"]
        USConfig["US Config:<br/>USD $<br/>Sales Tax 0-10%<br/>3 warehouses<br/>Stripe"]
        EUConfig["EU Config:<br/>EUR €<br/>VAT 17-27%<br/>3 warehouses<br/>Stripe"]
    end
    
    TaxCalc --> IndiaConfig
    TaxCalc --> USConfig
    TaxCalc --> EUConfig
    
    style IndiaDB fill:#d1ecf1
    style USDB fill:#d1ecf1
    style EUDB fill:#d1ecf1
    style RegionDetect fill:#fff3cd
    style GetClient fill:#fff3cd
```

---

## 13. Admin Multi-Region Access Architecture

```mermaid
flowchart TB
    subgraph Admins["Admin Users"]
        Global[Global Admin<br/>regionAccess: GLOBAL<br/>Sarah - Marketing<br/>Maria - Finance]
        Regional[Regional Admin<br/>regionAccess: REGIONAL<br/>allowedRegions: india, us<br/>David - Regional Manager]
        Single[Single Region Admin<br/>regionAccess: SINGLE<br/>primaryRegion: india<br/>Raj - Mumbai Warehouse]
    end
    
    Global --> Login[Admin Login]
    Regional --> Login
    Single --> Login
    
    Login --> JWT[JWT Token with:<br/>admin.id<br/>permissions[]<br/>regionAccess<br/>allowedRegions[]<br/>primaryRegion]
    
    JWT --> Dashboard[Admin Dashboard]
    
    Dashboard --> RegionSwitch{Region Switcher}
    
    RegionSwitch -->|Select India| CheckIndia{Has India<br/>Access?}
    RegionSwitch -->|Select US| CheckUS{Has US<br/>Access?}
    RegionSwitch -->|Select EU| CheckEU{Has EU<br/>Access?}
    
    CheckIndia -->|GLOBAL: Yes| IndiaAPI[India API Request]
    CheckIndia -->|REGIONAL: Check allowedRegions| IndiaAPI
    CheckIndia -->|SINGLE: Check primaryRegion| IndiaAPI
    CheckIndia -->|No Access| Forbidden1[403 Forbidden]
    
    CheckUS -->|GLOBAL: Yes| USAPI[US API Request]
    CheckUS -->|REGIONAL: Check allowedRegions| USAPI
    CheckUS -->|SINGLE: No| Forbidden2[403 Forbidden]
    
    CheckEU -->|GLOBAL: Yes| EUAPI[EU API Request]
    CheckEU -->|REGIONAL: No| Forbidden3[403 Forbidden]
    CheckEU -->|SINGLE: No| Forbidden4[403 Forbidden]
    
    subgraph Verification["Access Verification lib/adminAuth.ts"]
        VerifyToken[verifyAdminToken]
        CheckRegionAccess[hasRegionAccess<br/>admin, region]
        CheckPermission[verifyAdminPermission<br/>admin, permission]
    end
    
    IndiaAPI --> VerifyToken
    USAPI --> VerifyToken
    EUAPI --> VerifyToken
    
    VerifyToken --> CheckRegionAccess
    CheckRegionAccess --> CheckPermission
    
    CheckPermission --> GetDB[getPrismaClient region]
    
    GetDB --> RegionDBs{Route to<br/>Region DB}
    
    RegionDBs -->|india| IndiaDB[(India Database)]
    RegionDBs -->|us| USDB[(US Database)]
    RegionDBs -->|eu| EUDB[(EU Database)]
    
    IndiaDB --> AuditLog[Audit Log:<br/>admin.email<br/>region<br/>action<br/>timestamp]
    USDB --> AuditLog
    EUDB --> AuditLog
    
    AuditLog --> Success[200 Success]
    
    style Global fill:#d4edda
    style Regional fill:#fff3cd
    style Single fill:#f8d7da
    style Forbidden1 fill:#f8d7da
    style Forbidden2 fill:#f8d7da
    style Forbidden3 fill:#f8d7da
    style Forbidden4 fill:#f8d7da
    style Success fill:#d4edda
```

---

## How to View These Flowcharts

### In VS Code:
1. Install the **Markdown Preview Mermaid Support** extension
2. Open this file
3. Press `Cmd+Shift+V` (Mac) or `Ctrl+Shift+V` (Windows) for preview

### On GitHub:
- GitHub natively renders Mermaid diagrams - just view this file in your repository

### Export as Images:
Use https://mermaid.live to:
1. Copy any diagram code
2. Paste into the editor
3. Export as PNG/SVG

---

## Legend

| Color | Meaning |
|-------|---------|
| 🟢 Green | Start/End points, Success states |
| 🟡 Yellow | Transactions, Important operations |
| 🔵 Blue | Database operations |
| 🔴 Red | Errors, Forbidden actions |
| ⚪ White | Standard processes |

---

## Multi-Region Architecture Summary

The flowcharts above demonstrate:

1. **Region Detection** (Flow 1): How the system automatically detects user region from cookie, geo-location, or language
2. **Admin Access Control** (Flow 2): How admins with different access levels (GLOBAL/REGIONAL/SINGLE) access different regions
3. **Checkout Process** (Flow 3): How checkout calculations adapt to region (currency, tax system, shipping rates)
4. **Region Switching** (Flow 4): What happens when users manually switch regions
5. **Database Architecture** (Diagram 12): How the system routes queries to region-specific databases
6. **Admin Architecture** (Diagram 13): How admin region access is verified and enforced

### Key Multi-Region Features:

- **Automatic Region Detection**: Based on location, language, or user preference
- **Separate Databases**: Each region has its own PostgreSQL database with native pricing
- **Region-Specific Business Logic**: GST for India, Sales Tax for US, VAT for EU
- **Granular Admin Access**: Three levels of region access control
- **No Currency Conversion**: Prices set manually per region for market appropriateness
- **Warehouse-Based Shipping**: Distance calculated from nearest regional warehouse
