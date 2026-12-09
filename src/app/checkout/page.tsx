import { CatalogLayout } from "@/components/templates/CatalogLayout";
import { CheckoutView } from "@/components/organisms/CheckoutView";

export default function CheckoutPage() {
  return (
    <CatalogLayout>
      <div className="catalog-heading">
        <p className="eyebrow">ÚLTIMO PASO</p>
        <h1 className="font-serif font-light text-foreground">Tu pedido</h1>
      </div>
      <CheckoutView />
    </CatalogLayout>
  );
}
