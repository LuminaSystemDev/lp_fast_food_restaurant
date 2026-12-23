
# Landing Fast Food Restaurant

## 📝 Project Overview

**Description:** A modern, responsive landing page for a fast food restaurant, built with Astro and Tailwind CSS. The project includes a data-driven menu system with categories and food items, designed for high performance and easy deployment.

**Technologies:** Astro, Tailwind CSS, JSON

## 🌟 Functional Features

| Feature | Advantage |
| :--- | --- |
| **Menu by Categories** | Explore burgers, hot dogs, pizzas, drinks, combos, desserts, shawarma and empanadas with clear navigation. |
| **Product Cards** | View name, price, description, image, availability and tags for each food item. |
| **Promotions Section** | Discover special offers and discounts highlighted on the landing page. |
| **Contact & Location** | Find restaurant details, business hours and address quickly. |
| **Social Networks** | Access the business social profiles directly from the page. |
| **Responsive Design** | The experience adapts automatically to mobile, tablet and desktop screens. |

## 🛠️ Technical Features

| Feature | Advantage |
| :--- | --- |
| **Admin Panel** | Manage all site content from a dedicated interface. |
| **Admin Authentication** | Secure login/logout to protect the admin area. |
| **REST API** | Endpoints for categories, foods, promotions, schedules, location, contact and social networks. |
| **JSON-based Menu** | Update categories and products without modifying code. |
| **Astro Framework** | HTML rendering with zero JavaScript for ultra-fast loads and optimal SEO. |
| **Tailwind CSS** | Utility-first styling that is highly customizable without custom CSS. |
| **One-Click Deploy** | Ready for one-click deployment on Netlify and Vercel. |
| **Type Safety** | TypeScript type definitions (`src/types/`) to catch errors early and improve the developer experience. |

## 🚀 Project Structure

Inside of your Astro project, you'll see the following folders and files:

```text
/
├ public/
│   └── favicon.svg
├ src
│   ├── assets
│   │   └── astro.svg
│   ├── components
│   │   ├── FoodCard.astro
│   │   ├── SocialNetworks.astro
│   │   └── ...
│   ├── layouts
│   │   ├── Layout.astro
│   │   └── AdminLayout.astro
│   ├── pages
│   │   ├── index.astro
│   │   └── admin/
│   │       └── index.astro
│   ├── data
│   │   ├── collection-of-menu-categories.json
│   │   └── food-collection.json
│   └── styles
│       └── global.css
├ astro.config.mjs
├ package.json
├ netlify.toml
├ vercel.json
└ .gitignore
```
