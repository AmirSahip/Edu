import { createCategoryPage } from "@/features/lessons/server/category-page";

const { metadata, Page } = createCategoryPage("exercises");
export { metadata };
export default Page;
