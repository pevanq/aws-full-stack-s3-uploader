locals {
  name_parts = compact([
    var.project_name,
    random_id.name_suffix.hex,
  ])

  name_prefix = join("-", local.name_parts)
}
