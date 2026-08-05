import { createCategoryPage } from "@/features/lessons/server/category-page";

const { metadata, Page } = createCategoryPage("grammar");
export { metadata };
export default Page;
