import { createCategoryPage } from "@/features/lessons/server/category-page";

const { metadata, Page } = createCategoryPage("vocabulary");
export { metadata };
export default Page;
