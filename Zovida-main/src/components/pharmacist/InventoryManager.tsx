import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, Package, RefreshCw, Search, Plus, Save, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

interface InventoryItem {
  id: number;
  product_id: number;
  name: string;
  stock: number;
  price: number | null;
  updated_at: string;
  brand?: string;
  dosage_form?: string;
  strength?: string;
}

interface Product {
  id: number;
  name: string;
  brand: string;
  dosage_form: string;
  strength: string;
}

export const InventoryManager = () => {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  
  // Add Product State
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [productSearch, setProductSearch] = useState('');
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const pharmacistId = localStorage.getItem('zovida_user_id') || '6'; // Default for demo

  const fetchInventory = async () => {
    try {
      const res = await fetch(`http://localhost:8000/pharmacist/inventory/${pharmacistId}`);
      if (res.ok) {
        const data = await res.json();
        setInventory(data);
      }
    } catch (error) {
      console.error("Failed to fetch inventory", error);
      toast.error("Failed to load inventory");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const handleUpdateStock = async (item: InventoryItem, newStock: number) => {
    // Optimistic UI Update
    const oldStock = item.stock;
    setInventory(prev => prev.map(i => 
      i.id === item.id ? { ...i, stock: newStock } : i
    ));

    try {
      const res = await fetch('http://localhost:8000/pharmacist/inventory/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pharmacy_id: parseInt(pharmacistId),
          product_id: item.product_id,
          stock: newStock,
          price: item.price
        })
      });

      if (res.ok) {
        toast.success("Stock updated");
      } else {
        // Revert on failure
        setInventory(prev => prev.map(i => 
          i.id === item.id ? { ...i, stock: oldStock } : i
        ));
        toast.error("Failed to update stock");
      }
    } catch (error) {
      console.error(error);
      // Revert on failure
      setInventory(prev => prev.map(i => 
        i.id === item.id ? { ...i, stock: oldStock } : i
      ));
      toast.error("Error updating stock");
    }
  };

  const searchProducts = async (query: string) => {
    if (!query) return;
    setIsSearching(true);
    try {
      const res = await fetch(`http://localhost:8000/pharmacist/products/search?q=${query}`);
      if (res.ok) {
        const data = await res.json();
        setSearchResults(data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsSearching(false);
    }
  };

  const handleAddProduct = async (product: Product) => {
    try {
      const res = await fetch('http://localhost:8000/pharmacist/inventory/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pharmacy_id: parseInt(pharmacistId),
          product_id: product.id,
          stock: 0 // Start with 0 stock
        })
      });

      if (res.ok) {
        toast.success("Product added to inventory");
        fetchInventory(); // Refresh list
        setIsAddOpen(false);
        setProductSearch('');
        setSearchResults([]);
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to add product");
    }
  };

  const filteredInventory = inventory.filter(item => 
    item.name.toLowerCase().includes(search.toLowerCase()) ||
    (item.brand && item.brand.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="relative w-72">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search my inventory..." 
            className="pl-8"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" /> Add New Product
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Add Product to Inventory</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="flex gap-2">
                <Input 
                  placeholder="Search global catalog..." 
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && searchProducts(productSearch)}
                />
                <Button onClick={() => searchProducts(productSearch)} disabled={isSearching}>
                  {isSearching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                </Button>
              </div>
              
              <div className="max-h-[300px] overflow-y-auto space-y-2">
                {searchResults.map(product => (
                  <div key={product.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <div className="font-medium">{product.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {product.brand} • {product.strength} • {product.dosage_form}
                      </div>
                    </div>
                    <Button size="sm" onClick={() => handleAddProduct(product)}>
                      Add
                    </Button>
                  </div>
                ))}
                {searchResults.length === 0 && productSearch && !isSearching && (
                  <div className="text-center text-muted-foreground py-4">No products found</div>
                )}
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Current Stock Levels</CardTitle>
          <CardDescription>Real-time network inventory visibility.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Medication Name</TableHead>
                <TableHead>Details</TableHead>
                <TableHead>Current Stock</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Last Updated</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8">Loading inventory...</TableCell>
                </TableRow>
              ) : filteredInventory.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8">No items in inventory. Add products to start selling.</TableCell>
                </TableRow>
              ) : (
                filteredInventory.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {item.brand} • {item.strength}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button 
                          variant="outline" 
                          size="icon" 
                          className="h-6 w-6"
                          onClick={() => handleUpdateStock(item, Math.max(0, item.stock - 1))}
                        >
                          -
                        </Button>
                        <span className="w-8 text-center">{item.stock}</span>
                        <Button 
                          variant="outline" 
                          size="icon" 
                          className="h-6 w-6"
                          onClick={() => handleUpdateStock(item, item.stock + 1)}
                        >
                          +
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={
                        item.stock === 0 ? 'destructive' : 
                        item.stock < 10 ? 'secondary' : 'default'
                      }>
                        {item.stock === 0 ? 'Out of Stock' : item.stock < 10 ? 'Low Stock' : 'In Stock'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right text-xs text-muted-foreground">
                      {new Date(item.updated_at).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};
