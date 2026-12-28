import { CustomLink } from "@/components/link";
import { PageSkeleton } from "@/components/page-skeleton";

export default function CheckoutCancelPage() {
  return (
    <PageSkeleton
      title="Compra cancel·lada"
      sections={[
        {
          content: (
            <div>
              <p>No s&apos;ha completat la compra ni s&apos;ha fet cap càrrec.</p>
              <CustomLink to="/products">Tornar als productes</CustomLink>
            </div>
          ),
        },
      ]}
    />
  );
}
