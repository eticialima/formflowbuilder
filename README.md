# FormFlowBuilder

![Form Builder Interface](./doc/Screenshot_1.png)

Modern drag-and-drop form builder built with Angular.

## Features

* Drag and drop form builder
* Dynamic form rendering
* JSON schema generation
* Reactive Forms support
* Custom components support
* Reorder fields
* Live preview
* Clean and modern UI
* Extensible architecture

---

# Technologies

* Angular
* Angular CDK DragDrop
* Reactive Forms
* TypeScript
* SCSS

---

# Available Fields

Default fields:

* Text
* Textarea
* Number
* Checkbox
* Select
* Radio
* Date

Custom fields:

* Phone
* Combobox
* MultiSelect

---

# Builder Flow

```txt
Drag field
→ Drop into canvas
→ Configure properties
→ Generate schema
→ Render dynamic form
```

---

# Schema Example

```json
{
  "title": "Customer Form",
  "fields": [
    {
      "id": "1",
      "type": "text",
      "key": "name",
      "label": "Name",
      "placeholder": "Enter your name",
      "required": true
    },
    {
      "id": "2",
      "type": "select",
      "key": "status",
      "label": "Status",
      "options": [
        {
          "label": "Active",
          "value": "active"
        },
        {
          "label": "Inactive",
          "value": "inactive"
        }
      ]
    }
  ]
}
```

---

# Project Goal

FormFlowBuilder was created to provide a simple and flexible way to build dynamic forms visually.

The idea is to allow developers and teams to:

* create forms faster
* standardize layouts
* generate schemas dynamically
* evolve to workflow/BPM systems in the future

---

# Future Features

* Form versioning
* Conditional logic
* Validation rules
* Backend persistence
* Workflow integration
* Multi-step forms
* Permissions
* Themes
* Templates
* API integration

---

# Installation

```bash
npm install
```

```bash
ng serve
```

---

# Dependencies

```bash
npm install @angular/cdk
npm install @angular/material
npm install @angular/animations
```

---

# Development

Run locally:

```bash
ng serve
```

Open:

```txt
http://localhost:4200
```
 
---

# Author

Created and developed by **Leticia Lima**.

Focused on building modern workflow systems, dynamic form builders and scalable web applications using Angular, Django and modern web technologies.

GitHub: `@eticialima`
Linkedin: `@leticiarenata`

---


# License

MIT
