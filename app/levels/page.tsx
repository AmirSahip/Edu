import { createCategoryPage } from "@/features/lessons/server/category-page";

const { metadata, Page } = createCategoryPage("levels");
export { metadata };
export default Page;
