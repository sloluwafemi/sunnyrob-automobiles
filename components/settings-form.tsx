"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus, Trash2 } from "lucide-react"
import { loadSettings, saveSettings, type Settings } from "@/lib/storage"
import { useToast } from "@/hooks/use-toast"
import { formatCurrencyNGN, parseCurrencyNGN } from "@/lib/currency"

export function SettingsForm() {
  const { toast } = useToast()
  const [settings, setSettings] = useState<Settings>(() => loadSettings())
  const [newBranch, setNewBranch] = useState("")
  const [newStaff, setNewStaff] = useState("")
  const [newServiceName, setNewServiceName] = useState("")
  const [newServicePrice, setNewServicePrice] = useState("")

  const updateSettings = (updates: Partial<Settings>) => {
    setSettings((prev) => ({ ...prev, ...updates }))
  }

  const addBranch = () => {
    if (newBranch.trim() && !settings.branches.includes(newBranch.trim())) {
      updateSettings({ branches: [...settings.branches, newBranch.trim()] })
      setNewBranch("")
    }
  }

  const removeBranch = (branch: string) => {
    updateSettings({ branches: settings.branches.filter((b) => b !== branch) })
  }

  const addStaff = () => {
    if (newStaff.trim() && !settings.staff.includes(newStaff.trim())) {
      updateSettings({ staff: [...settings.staff, newStaff.trim()] })
      setNewStaff("")
    }
  }

  const removeStaff = (staff: string) => {
    updateSettings({ staff: settings.staff.filter((s) => s !== staff) })
  }

  const addService = () => {
    if (newServiceName.trim() && newServicePrice) {
      const price = parseCurrencyNGN(newServicePrice)
      if (price > 0) {
        const newService = { name: newServiceName.trim(), defaultPrice: price }
        updateSettings({ serviceCatalog: [...settings.serviceCatalog, newService] })
        setNewServiceName("")
        setNewServicePrice("")
      }
    }
  }

  const removeService = (index: number) => {
    updateSettings({ serviceCatalog: settings.serviceCatalog.filter((_, i) => i !== index) })
  }

  const updateService = (index: number, updates: Partial<{ name: string; defaultPrice: number }>) => {
    const updatedCatalog = settings.serviceCatalog.map((service, i) =>
      i === index ? { ...service, ...updates } : service,
    )
    updateSettings({ serviceCatalog: updatedCatalog })
  }

  const handleSave = () => {
    saveSettings(settings)
    toast({ title: "Settings saved", description: "Your settings have been saved successfully." })
  }

  const handleKeyPress = (e: React.KeyboardEvent, action: () => void) => {
    if (e.key === "Enter") {
      e.preventDefault()
      action()
    }
  }

  return (
    <div className="space-y-6">
      {/* Business Information */}
      <Card className="rounded-2xl border-neutral-200">
        <CardHeader>
          <CardTitle className="text-lg font-medium">Business Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="businessName">Business Name</Label>
              <Input
                id="businessName"
                value={settings.businessName}
                onChange={(e) => updateSettings({ businessName: e.target.value })}
                placeholder="BEL FIORE"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="logoText">Logo Text</Label>
              <Input
                id="logoText"
                value={settings.logoText}
                onChange={(e) => updateSettings({ logoText: e.target.value })}
                placeholder="Sunnyrob Automobiles"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Branches */}
      <Card className="rounded-2xl border-neutral-200">
        <CardHeader>
          <CardTitle className="text-lg font-medium">Branches</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              value={newBranch}
              onChange={(e) => setNewBranch(e.target.value)}
              placeholder="Add new branch"
              onKeyPress={(e) => handleKeyPress(e, addBranch)}
            />
            <Button onClick={addBranch} className="bg-[#7C3AED] hover:bg-[#7C3AED]/90">
              <Plus className="w-4 h-4" />
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {settings.branches.map((branch) => (
              <div key={branch} className="flex items-center gap-2 bg-muted px-3 py-1 rounded-md">
                <span className="text-sm">{branch}</span>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => removeBranch(branch)}
                  className="h-auto p-0 text-red-600 hover:text-red-700"
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Staff */}
      <Card className="rounded-2xl border-neutral-200">
        <CardHeader>
          <CardTitle className="text-lg font-medium">Staff Members</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              value={newStaff}
              onChange={(e) => setNewStaff(e.target.value)}
              placeholder="Add new staff member"
              onKeyPress={(e) => handleKeyPress(e, addStaff)}
            />
            <Button onClick={addStaff} className="bg-[#7C3AED] hover:bg-[#7C3AED]/90">
              <Plus className="w-4 h-4" />
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {settings.staff.map((staff) => (
              <div key={staff} className="flex items-center gap-2 bg-muted px-3 py-1 rounded-md">
                <span className="text-sm">{staff}</span>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => removeStaff(staff)}
                  className="h-auto p-0 text-red-600 hover:text-red-700"
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Receipt Configuration */}
      <Card className="rounded-2xl border-neutral-200">
        <CardHeader>
          <CardTitle className="text-lg font-medium">Receipt Configuration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="defaultVat">Default VAT %</Label>
              <Input
                id="defaultVat"
                type="number"
                min="0"
                max="100"
                value={settings.defaultVatPercent}
                onChange={(e) => updateSettings({ defaultVatPercent: Number.parseFloat(e.target.value) || 0 })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="receiptPrefix">Receipt No. Prefix</Label>
              <Input
                id="receiptPrefix"
                value={settings.receiptPrefix}
                onChange={(e) => updateSettings({ receiptPrefix: e.target.value })}
                placeholder="BF-"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="startingCounter">Starting Counter</Label>
              <Input
                id="startingCounter"
                type="number"
                min="1"
                value={settings.startingCounter}
                onChange={(e) => updateSettings({ startingCounter: Number.parseInt(e.target.value) || 1 })}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="currency">Currency</Label>
            <Input id="currency" value={settings.currency} readOnly className="bg-muted" />
            <p className="text-xs text-muted-foreground">Currency is fixed to NGN for this version.</p>
          </div>
        </CardContent>
      </Card>

      {/* Service Catalog */}
      <Card className="rounded-2xl border-neutral-200">
        <CardHeader>
          <CardTitle className="text-lg font-medium">Service Catalog</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              value={newServiceName}
              onChange={(e) => setNewServiceName(e.target.value)}
              placeholder="Service name"
              className="flex-1"
            />
            <Input
              value={newServicePrice}
              onChange={(e) => setNewServicePrice(e.target.value)}
              placeholder="₦0"
              className="w-32"
            />
            <Button onClick={addService} className="bg-[#7C3AED] hover:bg-[#7C3AED]/90">
              <Plus className="w-4 h-4" />
            </Button>
          </div>

          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Service Name</TableHead>
                  <TableHead>Default Price</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {settings.serviceCatalog.map((service, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      <Input
                        value={service.name}
                        onChange={(e) => updateService(index, { name: e.target.value })}
                        className="border-0 p-0 h-auto bg-transparent"
                      />
                    </TableCell>
                    <TableCell>
                      <Input
                        value={formatCurrencyNGN(service.defaultPrice)}
                        onChange={(e) => updateService(index, { defaultPrice: parseCurrencyNGN(e.target.value) })}
                        className="border-0 p-0 h-auto bg-transparent w-32"
                      />
                    </TableCell>
                    <TableCell>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => removeService(index)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {settings.serviceCatalog.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center text-muted-foreground py-8">
                      No services added yet. Add your first service above.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Communication Settings */}
      <Card className="rounded-2xl border-neutral-200">
        <CardHeader>
          <CardTitle className="text-lg font-medium">Communication Settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="emailEnabled">Email Notifications</Label>
              <p className="text-sm text-muted-foreground">Send receipts via email to clients</p>
            </div>
            <Switch
              id="emailEnabled"
              checked={settings.emailEnabled}
              onCheckedChange={(checked) => updateSettings({ emailEnabled: checked })}
            />
          </div>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="smsEnabled">SMS Notifications</Label>
              <p className="text-sm text-muted-foreground">Send receipt notifications via SMS</p>
            </div>
            <Switch
              id="smsEnabled"
              checked={settings.smsEnabled}
              onCheckedChange={(checked) => updateSettings({ smsEnabled: checked })}
            />
          </div>
          <p className="text-xs text-muted-foreground">
            Note: Email and SMS functionality are currently stubbed and will be implemented in a future version.
          </p>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button onClick={handleSave} className="bg-[#7C3AED] hover:bg-[#7C3AED]/90">
          Save Settings
        </Button>
      </div>
    </div>
  )
}
