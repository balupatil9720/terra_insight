import { useState, useEffect, useMemo } from 'react'

// ---------- INITIAL DATA ----------
const DEFAULT_ITEMS = [
  { "id": 1, "category": "Electronics", "region": "North", "item": "Display Panels", "weekly_demand": [120,135,98,150,160,142,130,155], "target": 140, "status": "active" },
  { "id": 2, "category": "Textiles", "region": "South", "item": "Woven Fabric", "weekly_demand": [80,75,90,85,70,88,92,78], "target": 85, "status": "active" },
  { "id": 3, "category": "Chemicals", "region": "East", "item": "Solvent A", "weekly_demand": [40,38,0,42,45,0,39,41], "target": 40, "status": "paused" },
  { "id": 4, "category": "Furniture", "region": "West", "item": "Chair Frames", "weekly_demand": [200,195,210,190,205,215,200,198], "target": 200, "status": "active" },
  { "id": 5, "category": "Pharma", "region": "North", "item": "Base Compound X", "weekly_demand": [55,60,58,62,57,61,59,63], "target": 60, "status": "active" },
  { "id": 6, "category": "Electronics", "region": "South", "item": "Sensor Modules", "weekly_demand": [300,310,290,320,315,300,325,310], "target": 310, "status": "active" },
  { "id": 7, "category": "Textiles", "region": "West", "item": "Knit Rolls", "weekly_demand": [65,0,0,70,68,0,72,66], "target": 68, "status": "paused" },
  { "id": 8, "category": "Chemicals", "region": "North", "item": "Reagent B", "weekly_demand": [22,25,23,0,0,0,0,0], "target": 22, "status": "discontinued" },
  { "id": 9, "category": "Furniture", "region": "East", "item": "Table Tops", "weekly_demand": [88,92,90,95,89,93,91,94], "target": 90, "status": "active" },
  { "id": 10, "category": "Pharma", "region": "South", "item": "Tablet Binder", "weekly_demand": [110,108,115,112,109,114,111,113], "target": 112, "status": "active" }
]

const getColorClass = (demand, target) => {
  if (target === 0) return 'bg-red-100 text-red-800'
  const percent = demand / target
  if (percent >= 0.9) return 'bg-green-100 text-green-800'
  if (percent >= 0.5) return 'bg-amber-100 text-amber-800'
  return 'bg-red-100 text-red-800'
}

const totalPerRow = (demand) => demand.reduce((a,b) => a+b, 0)

export default function App() {
  const [items, setItems] = useState(() => {
    const stored = localStorage.getItem('portpulse_items')
    return stored ? JSON.parse(stored) : DEFAULT_ITEMS
  })
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [statusFilters, setStatusFilters] = useState({ active: true, paused: true, discontinued: true })
  const [sortConfig, setSortConfig] = useState({ weekIdx: null, direction: 'asc' })
  const [selectedItem, setSelectedItem] = useState(null)
  const [panelOpen, setPanelOpen] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [formErrors, setFormErrors] = useState({})

  // localStorage persistence
  useEffect(() => {
    localStorage.setItem('portpulse_items', JSON.stringify(items))
  }, [items])

  const categories = useMemo(() => ['All', ...new Set(items.map(i => i.category))], [items])

  // filtering
  const filteredItems = useMemo(() => {
    return items.filter(item => {
      const matchCategory = categoryFilter === 'All' || item.category === categoryFilter
      const matchStatus = statusFilters[item.status]
      return matchCategory && matchStatus
    })
  }, [items, categoryFilter, statusFilters])

  // sorting (by weekly column)
  const sortedItems = useMemo(() => {
    if (sortConfig.weekIdx === null) return filteredItems
    const idx = sortConfig.weekIdx
    const dir = sortConfig.direction
    return [...filteredItems].sort((a,b) => {
      const valA = a.weekly_demand[idx]
      const valB = b.weekly_demand[idx]
      return dir === 'asc' ? valA - valB : valB - valA
    })
  }, [filteredItems, sortConfig])

  // weekly totals (filtered view)
  const weeklyTotals = useMemo(() => {
    const totals = Array(8).fill(0)
    filteredItems.forEach(item => {
      item.weekly_demand.forEach((val, i) => totals[i] += val)
    })
    return totals
  }, [filteredItems])

  const resetFilters = () => {
    setCategoryFilter('All')
    setStatusFilters({ active: true, paused: true, discontinued: true })
    setSortConfig({ weekIdx: null, direction: 'asc' })
  }

  const toggleStatus = (status) => {
    setStatusFilters(prev => ({ ...prev, [status]: !prev[status] }))
  }

  // Add item form state
  const [newItem, setNewItem] = useState({
    item: '', category: 'Electronics', region: 'North', target: 100,
    status: 'active', w1:0,w2:0,w3:0,w4:0,w5:0,w6:0,w7:0,w8:0
  })

  const validateForm = () => {
    const errors = {}
    if (!newItem.item.trim()) errors.item = 'Item name required'
    if (!Number.isInteger(Number(newItem.target)) || newItem.target <= 0) errors.target = 'Positive integer required'
    const weekly = [newItem.w1,newItem.w2,newItem.w3,newItem.w4,newItem.w5,newItem.w6,newItem.w7,newItem.w8]
    weekly.forEach((val, i) => {
      if (!Number.isInteger(Number(val)) || val < 0) errors[`w${i+1}`] = 'Non-negative integer'
    })
    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleAddItem = () => {
    if (!validateForm()) return
    const newId = Math.max(...items.map(i => i.id), 0) + 1
    const weeklyDemand = [newItem.w1,newItem.w2,newItem.w3,newItem.w4,newItem.w5,newItem.w6,newItem.w7,newItem.w8].map(Number)
    const itemToAdd = {
      id: newId,
      item: newItem.item.trim(),
      category: newItem.category,
      region: newItem.region,
      target: Number(newItem.target),
      status: newItem.status,
      weekly_demand: weeklyDemand
    }
    setItems(prev => [...prev, itemToAdd])
    setIsModalOpen(false)
    setNewItem({ item: '', category: 'Electronics', region: 'North', target: 100, status: 'active', w1:0,w2:0,w3:0,w4:0,w5:0,w6:0,w7:0,w8:0 })
    setFormErrors({})
  }

  // Detail panel helpers
  const avgDemand = (weekly) => (weekly.reduce((a,b)=>a+b,0)/8).toFixed(1)
  const zeroWeeks = (weekly) => weekly.filter(v => v === 0).length
  const trackingStatus = (item) => {
    const avg = item.weekly_demand.reduce((a,b)=>a+b,0)/8
    const ratio = avg / item.target
    if (ratio >= 0.9) return 'On target ✅'
    if (ratio >= 0.5) return 'Below target ⚠️'
    return 'At risk 🔴'
  }

  // Keyboard: Escape closes panel/modal
  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'Escape') {
        if (isModalOpen) setIsModalOpen(false)
        else if (panelOpen) setPanelOpen(false)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [isModalOpen, panelOpen])

  return (
    <div className="max-w-[1400px] mx-auto p-5 font-sans bg-gray-50 min-h-screen">
      {/* Toolbar */}
      <div className="bg-white rounded-2xl shadow-sm p-4 mb-6 flex flex-wrap justify-between items-center gap-4">
        <div className="flex flex-wrap gap-4 items-center">
          <div className="flex items-center gap-2 bg-gray-50 px-3 py-1 rounded-full">
            <span className="text-sm font-medium text-gray-700">📂 Category</span>
            <select
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value)}
              className="bg-white border border-gray-200 rounded-full px-3 py-1 text-sm"
            >
              {categories.map(cat => <option key={cat}>{cat}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-3 bg-gray-50 px-3 py-1 rounded-full">
            <span className="text-sm font-medium">🏷️ Status</span>
            <div className="flex gap-2">
              {['active','paused','discontinued'].map(s => (
                <label key={s} className="flex items-center gap-1 text-sm bg-white px-3 py-1 rounded-full border border-gray-200">
                  <input type="checkbox" checked={statusFilters[s]} onChange={() => toggleStatus(s)} />
                  {s.charAt(0).toUpperCase()+s.slice(1)}
                </label>
              ))}
            </div>
          </div>
          <button onClick={resetFilters} className="px-4 py-1.5 rounded-full border border-gray-300 text-gray-700 text-sm hover:bg-gray-50">⟳ Reset filters</button>
        </div>
        <button onClick={() => setIsModalOpen(true)} className="bg-teal-700 text-white px-4 py-1.5 rounded-full text-sm font-medium shadow-sm hover:bg-teal-800">+ Add new item</button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm overflow-x-auto">
        <table className="w-full text-sm min-w-[900px]">
          <thead className="bg-gray-50 text-gray-700 border-b">
            <tr>
              <th className="text-left p-3">Item</th><th>Category</th><th>Region</th><th>Status</th>
              {[...Array(8)].map((_, i) => (
                <th key={i} onClick={() => setSortConfig({ weekIdx: i, direction: sortConfig.weekIdx === i && sortConfig.direction === 'asc' ? 'desc' : 'asc' })} className="cursor-pointer hover:bg-gray-100 p-3">
                  W{i+1} {sortConfig.weekIdx === i && (sortConfig.direction === 'asc' ? '▲' : '▼')}
                </th>
              ))}
              <th className="p-3">Total</th>
            </tr>
          </thead>
          <tbody>
            {sortedItems.map(item => (
              <tr key={item.id} onClick={() => { setSelectedItem(item); setPanelOpen(true) }} className="border-b hover:bg-gray-50 cursor-pointer">
                <td className="p-3 font-medium">{item.item}</td>
                <td className="p-3 text-center">{item.category}</td>
                <td className="p-3 text-center">{item.region}</td>
                <td className="p-3 text-center">
                  <span className={`inline-block px-2 py-1 rounded-full text-xs font-semibold capitalize
                    ${item.status === 'active' ? 'bg-green-100 text-green-800' : item.status === 'paused' ? 'bg-amber-100 text-amber-800' : 'bg-gray-100 text-gray-600'}`}>
                    {item.status}
                  </span>
                </td>
                {item.weekly_demand.map((val, idx) => (
                  <td key={idx} className="p-1 text-center">
                    <div className={`rounded-full py-1 px-2 inline-block min-w-[48px] ${getColorClass(val, item.target)}`}>{val}</div>
                  </td>
                ))}
                <td className="p-3 text-center font-semibold">{totalPerRow(item.weekly_demand)}</td>
              </tr>
            ))}
            {filteredItems.length === 0 && (
              <tr><td colSpan={13} className="text-center p-8 text-gray-400">No items match filters</td></tr>
            )}
          </tbody>
          <tfoot className="bg-gray-100 font-bold border-t-2">
            <tr>
              <td colSpan={4} className="p-3">📊 Weekly totals (filtered)</td>
              {weeklyTotals.map((total,i) => <td key={i} className="p-3 text-center">{total}</td>)}
              <td className="p-3 text-center">{weeklyTotals.reduce((a,b)=>a+b,0)}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Detail Panel (right drawer) */}
      <div className={`fixed top-0 right-0 h-full w-96 bg-white shadow-xl z-50 transition-transform duration-300 flex flex-col ${panelOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex justify-between items-center p-5 border-b">
          <h2 className="text-lg font-bold">📋 Item details</h2>
          <button onClick={() => setPanelOpen(false)} className="text-gray-500 hover:text-gray-800 text-xl">✕</button>
        </div>
        {selectedItem && (
          <div className="p-5 overflow-auto space-y-4">
            <div className="flex justify-between"><span className="font-medium">Item:</span> {selectedItem.item}</div>
            <div className="flex justify-between"><span className="font-medium">Category / Region:</span> {selectedItem.category} · {selectedItem.region}</div>
            <div className="flex justify-between"><span className="font-medium">Status:</span> <span className={`capitalize px-2 py-0.5 rounded-full text-xs ${selectedItem.status === 'active' ? 'bg-green-100' : selectedItem.status === 'paused' ? 'bg-amber-100' : 'bg-gray-100'}`}>{selectedItem.status}</span></div>
            <div className="flex justify-between"><span className="font-medium">Target / week:</span> {selectedItem.target}</div>
            <div className="flex justify-between"><span className="font-medium">Average demand:</span> {avgDemand(selectedItem.weekly_demand)}</div>
            <div className="flex justify-between"><span className="font-medium">Zero‑demand weeks:</span> {zeroWeeks(selectedItem.weekly_demand)}</div>
            <div className="flex justify-between items-center"><span className="font-medium">Tracking:</span> <span className="bg-indigo-50 px-3 py-1 rounded-full text-xs">{trackingStatus(selectedItem)}</span></div>
            <div><span className="font-medium">Weekly demands:</span> {selectedItem.weekly_demand.join(', ')}</div>
            {/* Sparkline (bonus) */}
            <div className="pt-2">
              <div className="text-xs text-gray-500 mb-1">📈 Weekly trend (relative)</div>
              <div className="flex gap-1 items-end h-16">
                {selectedItem.weekly_demand.map((val, i) => {
                  const maxVal = Math.max(...selectedItem.weekly_demand, 1)
                  const height = Math.max(20, (val / maxVal) * 48)
                  return <div key={i} style={{ height: `${height}px` }} className="flex-1 bg-teal-600 rounded-t-md" title={`W${i+1}: ${val}`}></div>
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add Item Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={e => e.target === e.currentTarget && setIsModalOpen(false)}>
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 max-h-[90vh] overflow-auto">
            <h3 className="text-xl font-bold mb-4">➕ New demand item</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium">Item name *</label>
                <input type="text" className="w-full border rounded-xl px-3 py-2 mt-1" value={newItem.item} onChange={e => setNewItem({...newItem, item: e.target.value})} />
                {formErrors.item && <p className="text-red-500 text-xs mt-1">{formErrors.item}</p>}
              </div>
              <div><label className="block text-sm">Category</label>
                <select className="w-full border rounded-xl px-3 py-2" value={newItem.category} onChange={e => setNewItem({...newItem, category: e.target.value})}>
                  {['Electronics','Textiles','Chemicals','Furniture','Pharma'].map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div><label className="block text-sm">Region</label>
                <select className="w-full border rounded-xl px-3 py-2" value={newItem.region} onChange={e => setNewItem({...newItem, region: e.target.value})}>
                  {['North','South','East','West'].map(r => <option key={r}>{r}</option>)}
                </select>
              </div>
              <div><label className="block text-sm">Target *</label>
                <input type="number" className="w-full border rounded-xl px-3 py-2" value={newItem.target} onChange={e => setNewItem({...newItem, target: e.target.value})} />
                {formErrors.target && <p className="text-red-500 text-xs">{formErrors.target}</p>}
              </div>
              <div><label className="block text-sm">Status</label>
                <select className="w-full border rounded-xl px-3 py-2" value={newItem.status} onChange={e => setNewItem({...newItem, status: e.target.value})}>
                  <option>active</option><option>paused</option><option>discontinued</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm">Weekly demand (W1-W8) *</label>
                <div className="grid grid-cols-4 gap-2 mt-1">
                  {[1,2,3,4,5,6,7,8].map(w => (
                    <div key={w}>
                      <input type="number" placeholder={`W${w}`} className="w-full border rounded-lg px-2 py-1 text-sm" value={newItem[`w${w}`]} onChange={e => setNewItem({...newItem, [`w${w}`]: e.target.value})} />
                      {formErrors[`w${w}`] && <p className="text-red-500 text-[10px]">{formErrors[`w${w}`]}</p>}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 border rounded-full text-gray-700">Cancel</button>
              <button onClick={handleAddItem} className="px-4 py-2 bg-teal-700 text-white rounded-full">Create item</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}