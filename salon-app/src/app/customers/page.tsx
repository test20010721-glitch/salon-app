'use client'

import { useState, useEffect, useCallback } from 'react'
import { supabase, type Customer } from '@/lib/supabase'
import AddCustomerModal from './AddCustomerModal'
import CustomerListClient from './CustomerListClient'

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)

  const fetchCustomers = useCallback(async () => {
    const { data } = await supabase
      .from('customers')
      .select('*')
      .order('created_at', { ascending: false })
    setCustomers(data || [])
    setLoading(false)
  }, [])

  useEffect(() => { fetchCustomers() }, [fetchCustomers])

  return (
    <div className="">
      <div className="page-container">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-warm-800">顧客管理</h1>
            <p className="text-sm text-warm-400 mt-0.5">{customers.length}名登録済み</p>
          </div>
          <AddCustomerModal onAdded={fetchCustomers} />
        </div>

        {loading ? (
          <div className="card p-10 text-center">
            <div className="w-6 h-6 border-2 border-warm-200 border-t-brand-400 rounded-full animate-spin mx-auto" />
          </div>
        ) : (
          <CustomerListClient customers={customers} />
        )}
      </div>
    </div>
  )
}
