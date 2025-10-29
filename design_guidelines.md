# OptiChain – AI Supply Chain Optimizer Design Guidelines

## Design Approach
**Reference-Based Approach**: Drawing inspiration from modern SaaS platforms like Notion and Linear, known for clean interfaces, smooth animations, and professional aesthetics. This approach aligns with the data visualization and AI-querying nature of the application.

## Typography System
- **Primary Font**: Inter for UI elements and body text
- **Secondary Font**: Poppins for headings and emphasis
- **Hierarchy**:
  - Hero Headings: text-5xl to text-6xl, font-bold
  - Section Headings: text-3xl to text-4xl, font-semibold
  - Card Titles: text-xl, font-semibold
  - Body Text: text-base, font-normal
  - Buttons/CTAs: text-sm to text-base, font-medium

## Layout & Spacing System
- **Spacing Units**: Consistently use Tailwind units: 4, 6, 8, 12, 16, 24
- **Primary Spacing**: 24px (p-6, gap-6) for card interiors and general components
- **Section Spacing**: py-16 to py-24 for vertical page sections
- **Container**: max-w-7xl for main content areas
- **Grid System**: Responsive grid with gap-6 to gap-8

## Component Library

### Landing Page Components
1. **Hero Section**
   - Full-width gradient background (from #3B82F6 to #FFFFFF)
   - Centered content layout with max-w-4xl
   - Large heading (text-5xl) + subtitle (text-xl)
   - "Launch Dashboard" CTA button with rounded-lg, px-8, py-3
   - Subtle fade-in animation on load

2. **Navigation**
   - Minimal top navigation bar
   - Logo/brand on left
   - Primary CTA button on right

### Data Dashboard Components
1. **Interactive Dashboard Cards**
   - Three-column grid layout (grid-cols-1 md:grid-cols-3)
   - Card styling: bg-[#F8FAFC], rounded-xl, shadow-lg
   - Color-coded shadows:
     - Inventory: Blue shadow (shadow-blue-200)
     - Suppliers: Purple shadow (shadow-purple-200)
     - Logistics: Emerald shadow (shadow-emerald-200)
   - Hover animations: transform scale-105, shadow-2xl
   - Card content: Icon + Title + Metrics/Stats
   - Transition: transition-all duration-300

2. **Dashboard Layout**
   - Top header with page title and actions
   - Card grid with gap-8
   - Padding: px-6 py-8 for main container

### RAG Query Page Components
1. **File Upload Section**
   - Drag-and-drop zone with dashed border
   - CSV file input with icon
   - Upload status indicator
   - Styling: border-2 border-dashed, rounded-lg, p-8

2. **Query Interface**
   - Full-width textarea with rounded-lg, border styling
   - "Ask OptiChain" button: bg-[#3B82F6], hover state with darker shade
   - Proper spacing between elements (gap-6)

3. **AI Response Display**
   - Dedicated response area with bg-[#F8FAFC]
   - Loading state with animation
   - Formatted AI response with proper typography
   - Rounded-lg, p-6 styling

## Visual Effects & Interactions
- **Hover Transitions**: All interactive elements use transition-all duration-300
- **Card Hovers**: Scale transform (scale-105) + enhanced shadows
- **Button Hovers**: Slight darkening of background color
- **Smooth Scrolling**: Implement scroll-smooth behavior
- **Minimal Animations**: Subtle fade-ins on page load, avoid excessive motion

## Color Usage Guide
- **Primary Actions**: #3B82F6 (blue) for CTAs and primary buttons
- **Secondary Elements**: #8B5CF6 (purple) for accents and secondary actions
- **Success States**: #10B981 (emerald) for positive feedback
- **Text**: #1F2937 (dark grey) for primary text
- **Backgrounds**: #F8FAFC (light grey) for cards, gradient (blue to white) for hero
- **Borders**: Light grey borders for inputs and containers

## Page-Specific Guidelines

### Landing Page
- Single-page design with hero-focused layout
- Gradient background spanning full viewport
- Centered content with ample whitespace
- Clear call-to-action prominence

### Data Dashboard
- Grid-based card layout emphasizing data visualization
- Each card represents a different supply chain aspect
- Interactive elements with visual feedback
- Clean, scannable information architecture

### RAG Query Page
- Two-column layout on desktop (md:grid-cols-2) for upload and query
- Full-width response section below
- Clear visual separation between input and output areas
- Loading states during AI processing

## Responsive Behavior
- **Mobile**: Single column stacking (grid-cols-1)
- **Tablet**: Two-column layouts where appropriate (md:grid-cols-2)
- **Desktop**: Full three-column grids (lg:grid-cols-3)
- Consistent padding adjustments: px-4 on mobile, px-6 on tablet, px-8 on desktop