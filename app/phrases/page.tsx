import { createCategoryPage } from "@/features/lessons/server/category-page";

const { metadata, Page } = createCategoryPage("phrases");
export { metadata };
export default Page;
