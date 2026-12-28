import { UploadDesignForm } from "@/components/UploadDesignForm";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  path: "/pages/upload-your-design",
  prefix: "/ar",
  title: "ارفع تصميمك",
  description: "ارفع تصميمك أو اطلب تصميماً مجانياً وعرض سعر من ميني ميرش.",
});

export default function ArabicUploadYourDesignPage() {
  return <UploadDesignForm />;
}
