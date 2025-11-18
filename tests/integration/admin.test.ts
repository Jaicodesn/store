/**
 * Integration Tests for Admin Dashboard Functionality
 */

describe('Admin Dashboard', () => {
  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'
  let adminToken: string

  beforeAll(async () => {
    // Login as admin
    const response = await fetch(`${API_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@shopvasudha.com',
        password: 'admin123'
      })
    })
    const data = await response.json()
    adminToken = data.token
  })

  describe('Financial Dashboard', () => {
    it('should get total revenue', async () => {
      const response = await fetch(`${API_URL}/api/admin/finance/revenue`, {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      })

      expect(response.status).toBe(200)

      const data = await response.json()
      expect(data.totalRevenue).toBeDefined()
      expect(typeof data.totalRevenue).toBe('number')
      expect(data.totalRevenue).toBeGreaterThanOrEqual(0)
    })

    it('should get revenue by period', async () => {
      const response = await fetch(
        `${API_URL}/api/admin/finance/revenue?period=monthly`,
        { headers: { 'Authorization': `Bearer ${adminToken}` } }
      )

      const data = await response.json()
      expect(data.periods).toBeDefined()
      expect(Array.isArray(data.periods)).toBe(true)
    })

    it('should calculate total sales', async () => {
      const response = await fetch(`${API_URL}/api/admin/finance/sales`, {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      })

      const data = await response.json()
      expect(data.totalSales).toBeDefined()
      expect(data.orderCount).toBeDefined()
      expect(data.averageOrderValue).toBeDefined()
    })

    it('should track tax collected', async () => {
      const response = await fetch(`${API_URL}/api/admin/finance/taxes`, {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      })

      const data = await response.json()
      expect(data.totalTax).toBeDefined()
      expect(data.taxRate).toBe(0.18) // 18% GST
    })

    it('should show profit margins', async () => {
      const response = await fetch(`${API_URL}/api/admin/finance/margins`, {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      })

      const data = await response.json()
      expect(data.grossProfit).toBeDefined()
      expect(data.netProfit).toBeDefined()
      expect(data.marginPercentage).toBeDefined()
    })

    it('should generate financial reports', async () => {
      const response = await fetch(
        `${API_URL}/api/admin/finance/report?startDate=2024-01-01&endDate=2024-12-31`,
        { headers: { 'Authorization': `Bearer ${adminToken}` } }
      )

      const data = await response.json()
      expect(data.report).toBeDefined()
      expect(data.summary).toBeDefined()
    })

    it('should track payment methods breakdown', async () => {
      const response = await fetch(`${API_URL}/api/admin/finance/payment-methods`, {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      })

      const data = await response.json()
      expect(data.methods).toBeDefined()
      expect(data.methods.CARD).toBeDefined()
      expect(data.methods.UPI).toBeDefined()
      expect(data.methods.COD).toBeDefined()
    })

    it('should require admin authentication', async () => {
      const response = await fetch(`${API_URL}/api/admin/finance/revenue`)

      expect(response.status).toBe(401)
    })
  })

  describe('Order Processing Dashboard', () => {
    it('should list all orders', async () => {
      const response = await fetch(`${API_URL}/api/admin/orders`, {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      })

      expect(response.status).toBe(200)

      const data = await response.json()
      expect(Array.isArray(data.orders)).toBe(true)
    })

    it('should filter orders by status', async () => {
      const response = await fetch(
        `${API_URL}/api/admin/orders?status=PENDING`,
        { headers: { 'Authorization': `Bearer ${adminToken}` } }
      )

      const data = await response.json()
      data.orders.forEach((order: any) => {
        expect(order.status).toBe('PENDING')
      })
    })

    it('should get order details', async () => {
      // First get an order
      const listResponse = await fetch(`${API_URL}/api/admin/orders`, {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      })
      const listData = await listResponse.json()
      const orderId = listData.orders[0]?.id

      if (orderId) {
        const response = await fetch(`${API_URL}/api/admin/orders/${orderId}`, {
          headers: { 'Authorization': `Bearer ${adminToken}` }
        })

        const data = await response.json()
        expect(data.id).toBe(orderId)
        expect(data.items).toBeDefined()
        expect(data.customer).toBeDefined()
        expect(data.total).toBeDefined()
      }
    })

    it('should update order status', async () => {
      const orderId = 'test-order-1'
      const response = await fetch(`${API_URL}/api/admin/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${adminToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: 'PROCESSING' })
      })

      expect(response.status).toBe(200)

      const data = await response.json()
      expect(data.status).toBe('PROCESSING')
    })

    it('should track order fulfillment time', async () => {
      const response = await fetch(`${API_URL}/api/admin/orders/analytics/fulfillment`, {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      })

      const data = await response.json()
      expect(data.averageFulfillmentTime).toBeDefined()
      expect(data.fastestOrder).toBeDefined()
      expect(data.slowestOrder).toBeDefined()
    })

    it('should count orders by status', async () => {
      const response = await fetch(`${API_URL}/api/admin/orders/count`, {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      })

      const data = await response.json()
      expect(data.PENDING).toBeDefined()
      expect(data.PROCESSING).toBeDefined()
      expect(data.SHIPPED).toBeDefined()
      expect(data.DELIVERED).toBeDefined()
      expect(data.CANCELLED).toBeDefined()
    })

    it('should search orders by customer', async () => {
      const response = await fetch(
        `${API_URL}/api/admin/orders?customer=john@example.com`,
        { headers: { 'Authorization': `Bearer ${adminToken}` } }
      )

      const data = await response.json()
      data.orders.forEach((order: any) => {
        expect(order.customer.email).toContain('john')
      })
    })

    it('should export orders as CSV', async () => {
      const response = await fetch(`${API_URL}/api/admin/orders/export?format=csv`, {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      })

      expect(response.status).toBe(200)
      expect(response.headers.get('content-type')).toContain('csv')
    })
  })

  describe('Order Status Tracking', () => {
    it('should track order lifecycle', async () => {
      const orderId = 'test-order-1'
      const statuses = ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED']

      for (const status of statuses) {
        const response = await fetch(`${API_URL}/api/admin/orders/${orderId}/status`, {
          method: 'PATCH',
          headers: {
            'Authorization': `Bearer ${adminToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ status })
        })

        expect(response.status).toBe(200)
      }

      // Verify history
      const historyResponse = await fetch(
        `${API_URL}/api/admin/orders/${orderId}/history`,
        { headers: { 'Authorization': `Bearer ${adminToken}` } }
      )

      const history = await historyResponse.json()
      expect(history.length).toBeGreaterThanOrEqual(statuses.length)
    })

    it('should validate status transitions', async () => {
      const orderId = 'test-order-2'

      // Try invalid transition (DELIVERED -> PENDING)
      await fetch(`${API_URL}/api/admin/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${adminToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: 'DELIVERED' })
      })

      const response = await fetch(`${API_URL}/api/admin/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${adminToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: 'PENDING' })
      })

      expect(response.status).toBe(400)
    })

    it('should notify customer on status change', async () => {
      const orderId = 'test-order-3'
      const response = await fetch(`${API_URL}/api/admin/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${adminToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
          status: 'SHIPPED',
          notifyCustomer: true,
          trackingNumber: 'TRACK123456'
        })
      })

      expect(response.status).toBe(200)

      const data = await response.json()
      expect(data.notificationSent).toBe(true)
    })
  })

  describe('Returns Management', () => {
    it('should list all return requests', async () => {
      const response = await fetch(`${API_URL}/api/admin/returns`, {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      })

      expect(response.status).toBe(200)

      const data = await response.json()
      expect(Array.isArray(data.returns)).toBe(true)
    })

    it('should filter returns by status', async () => {
      const response = await fetch(
        `${API_URL}/api/admin/returns?status=PENDING`,
        { headers: { 'Authorization': `Bearer ${adminToken}` } }
      )

      const data = await response.json()
      data.returns.forEach((returnReq: any) => {
        expect(returnReq.status).toBe('PENDING')
      })
    })

    it('should approve return request', async () => {
      const returnId = 'return-123'
      const response = await fetch(`${API_URL}/api/admin/returns/${returnId}/approve`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${adminToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
          approved: true,
          refundAmount: 5999,
          reason: 'Product defect'
        })
      })

      expect(response.status).toBe(200)

      const data = await response.json()
      expect(data.status).toBe('APPROVED')
      expect(data.refundAmount).toBe(5999)
    })

    it('should reject return request', async () => {
      const returnId = 'return-456'
      const response = await fetch(`${API_URL}/api/admin/returns/${returnId}/reject`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${adminToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
          reason: 'Return window expired'
        })
      })

      expect(response.status).toBe(200)

      const data = await response.json()
      expect(data.status).toBe('REJECTED')
    })

    it('should track return statistics', async () => {
      const response = await fetch(`${API_URL}/api/admin/returns/stats`, {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      })

      const data = await response.json()
      expect(data.totalReturns).toBeDefined()
      expect(data.approvalRate).toBeDefined()
      expect(data.commonReasons).toBeDefined()
    })

    it('should process refund', async () => {
      const returnId = 'return-789'
      const response = await fetch(`${API_URL}/api/admin/returns/${returnId}/refund`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${adminToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
          amount: 5999,
          method: 'ORIGINAL_PAYMENT'
        })
      })

      expect(response.status).toBe(200)

      const data = await response.json()
      expect(data.refundProcessed).toBe(true)
      expect(data.refundId).toBeDefined()
    })
  })

  describe('Customer Support Tickets', () => {
    it('should list all support tickets', async () => {
      const response = await fetch(`${API_URL}/api/admin/tickets`, {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      })

      expect(response.status).toBe(200)

      const data = await response.json()
      expect(Array.isArray(data.tickets)).toBe(true)
    })

    it('should filter tickets by status', async () => {
      const response = await fetch(
        `${API_URL}/api/admin/tickets?status=OPEN`,
        { headers: { 'Authorization': `Bearer ${adminToken}` } }
      )

      const data = await response.json()
      data.tickets.forEach((ticket: any) => {
        expect(ticket.status).toBe('OPEN')
      })
    })

    it('should filter tickets by priority', async () => {
      const response = await fetch(
        `${API_URL}/api/admin/tickets?priority=HIGH`,
        { headers: { 'Authorization': `Bearer ${adminToken}` } }
      )

      const data = await response.json()
      data.tickets.forEach((ticket: any) => {
        expect(ticket.priority).toBe('HIGH')
      })
    })

    it('should get ticket details with conversation', async () => {
      const ticketId = 'ticket-123'
      const response = await fetch(`${API_URL}/api/admin/tickets/${ticketId}`, {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      })

      const data = await response.json()
      expect(data.id).toBe(ticketId)
      expect(data.customer).toBeDefined()
      expect(data.messages).toBeDefined()
      expect(Array.isArray(data.messages)).toBe(true)
    })

    it('should reply to ticket', async () => {
      const ticketId = 'ticket-123'
      const response = await fetch(`${API_URL}/api/admin/tickets/${ticketId}/reply`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${adminToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
          message: 'Thank you for contacting us. We are looking into your issue.',
          internal: false
        })
      })

      expect(response.status).toBe(200)

      const data = await response.json()
      expect(data.messageAdded).toBe(true)
    })

    it('should assign ticket to agent', async () => {
      const ticketId = 'ticket-456'
      const response = await fetch(`${API_URL}/api/admin/tickets/${ticketId}/assign`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${adminToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
          agentId: 'agent-123'
        })
      })

      expect(response.status).toBe(200)

      const data = await response.json()
      expect(data.assignedTo).toBe('agent-123')
    })

    it('should close ticket', async () => {
      const ticketId = 'ticket-789'
      const response = await fetch(`${API_URL}/api/admin/tickets/${ticketId}/close`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${adminToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
          resolution: 'Issue resolved. Refund processed.',
          satisfactionRating: 5
        })
      })

      expect(response.status).toBe(200)

      const data = await response.json()
      expect(data.status).toBe('CLOSED')
    })

    it('should track ticket response time', async () => {
      const response = await fetch(`${API_URL}/api/admin/tickets/metrics`, {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      })

      const data = await response.json()
      expect(data.averageResponseTime).toBeDefined()
      expect(data.averageResolutionTime).toBeDefined()
      expect(data.satisfactionScore).toBeDefined()
    })

    it('should search tickets by keyword', async () => {
      const response = await fetch(
        `${API_URL}/api/admin/tickets?search=refund`,
        { headers: { 'Authorization': `Bearer ${adminToken}` } }
      )

      const data = await response.json()
      data.tickets.forEach((ticket: any) => {
        const matchesSearch = 
          ticket.subject.toLowerCase().includes('refund') ||
          ticket.description.toLowerCase().includes('refund')
        expect(matchesSearch).toBe(true)
      })
    })
  })

  describe('Admin Analytics Dashboard', () => {
    it('should get overview metrics', async () => {
      const response = await fetch(`${API_URL}/api/admin/analytics/overview`, {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      })

      const data = await response.json()
      expect(data.totalOrders).toBeDefined()
      expect(data.totalRevenue).toBeDefined()
      expect(data.totalCustomers).toBeDefined()
      expect(data.averageOrderValue).toBeDefined()
    })

    it('should track customer acquisition', async () => {
      const response = await fetch(`${API_URL}/api/admin/analytics/customers`, {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      })

      const data = await response.json()
      expect(data.newCustomers).toBeDefined()
      expect(data.returningCustomers).toBeDefined()
      expect(data.retentionRate).toBeDefined()
    })

    it('should analyze top products', async () => {
      const response = await fetch(`${API_URL}/api/admin/analytics/products/top`, {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      })

      const data = await response.json()
      expect(Array.isArray(data.products)).toBe(true)
      expect(data.products[0].sales).toBeDefined()
      expect(data.products[0].revenue).toBeDefined()
    })

    it('should track inventory levels', async () => {
      const response = await fetch(`${API_URL}/api/admin/analytics/inventory`, {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      })

      const data = await response.json()
      expect(data.lowStock).toBeDefined()
      expect(data.outOfStock).toBeDefined()
      expect(data.totalValue).toBeDefined()
    })
  })
})
