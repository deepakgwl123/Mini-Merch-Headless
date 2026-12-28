import { UploadDesignForm } from "@/components/UploadDesignForm";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  path: "/pages/upload-your-design",
  title: "Upload Your Design",
  description:
    "Upload your artwork or request a free custom design and quote from Mini-Merch.",
});

export default function UploadYourDesignPage() {
  return <UploadDesignForm />;
}
