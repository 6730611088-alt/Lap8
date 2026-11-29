<template>
  <q-page padding class="q-mx-auto" style="max-width: 1000px">
    <div class="row items-center q-mb-md q-gutter-sm">
      <q-icon :name="icon" size="30px" color="primary" />
      <div class="text-h5 text-weight-medium">{{ title }}</div>
      <q-space />
      <q-btn color="primary" icon="add" :label="`เพิ่ม${itemLabel}`" @click="openCreate" />
    </div>
    <slot name="summary" :items="store.items" />
    <q-banner v-if="store.error" class="bg-red-1 text-negative rounded-borders q-mb-md">
      <template #avatar><q-icon name="error" color="negative" /></template>
      เกิดข้อผิดพลาด: {{ store.error }}
      <template #action>
        <q-btn flat color="negative" label="ลองใหม่" @click="load" />
      </template>
    </q-banner>

    <q-table
      flat
      bordered
      :rows="store.items"
      :columns="columns"
      row-key="id"
      :loading="store.loading"
      :filter="search"
      :pagination="{ rowsPerPage: 8 }"
      rows-per-page-label="แถวต่อหน้า"
    >
      <template #top-right>
        <q-input v-model="search" dense outlined debounce="200" placeholder="ค้นหา...">
          <template #append><q-icon name="search" /></template>
        </q-input>
      </template>
      <template #loading>
        <q-inner-loading showing color="primary">
          <q-spinner size="40px" color="primary" />
        </q-inner-loading>
      </template>
      <template #no-data>
        <div v-if="!store.loading && !store.error" class="full-width column items-center q-pa-lg text-grey-6">
          <q-icon name="inbox" size="48px" />
          <div class="q-mt-sm">ยังไม่มีข้อมูล{{ itemLabel }}</div>
          <q-btn flat color="primary" :label="`เพิ่ม${itemLabel}แรก`" class="q-mt-sm" @click="openCreate" />
        </div>
      </template>
      <template #body-cell-actions="props">
        <q-td :props="props" class="text-right">
          <q-btn flat round dense color="primary" icon="edit" :aria-label="`แก้ไข${itemLabel}`" @click="openEdit(props.row)" />
          <q-btn flat round dense color="negative" icon="delete_outline" :aria-label="`ลบ${itemLabel}`" @click="confirmDelete(props.row)" />
        </q-td>
      </template>
    </q-table>
    <q-dialog v-model="dialog" persistent>
      <q-card style="width: 520px; max-width: 95vw">
        <q-form @submit="onSubmit">
          <q-card-section class="text-h6">
            {{ editingId ? `แก้ไข${itemLabel}` : `เพิ่ม${itemLabel}` }}
          </q-card-section>
          <q-card-section class="q-gutter-md">
            <template v-for="f in formFields" :key="f.name">
              <q-select
                v-if="f.type === 'select'"
                v-model="form[f.name]"
                :options="f.options"
                :label="f.label"
                emit-value
                map-options
                outlined
                dense
                :disable="!!editingId && !!f.disableOnEdit"
                :rules="rulesFor(f)"
              />
              <q-input
                v-else
                v-model="form[f.name]"
                :type="inputType(f)"
                :label="f.label"
                :stack-label="f.type === 'date' || f.type === 'datetime'"
                :autogrow="f.type === 'textarea'"
                outlined
                dense
                :disable="!!editingId && !!f.disableOnEdit"
                :rules="rulesFor(f)"
              />
            </template>
          </q-card-section>

          <q-card-actions align="right">
            <q-btn flat label="ยกเลิก" v-close-popup />
            <q-btn type="submit" color="primary" label="บันทึก" :loading="store.saving" />
          </q-card-actions>
        </q-form>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useQuasar } from 'quasar'
import { toMessage } from '@/api/http'

const props = defineProps({
  title: { type: String, required: true },
  icon: { type: String, default: 'list' },
  itemLabel: { type: String, default: 'รายการ' },
  store: { type: Object, required: true }, // Pinia store
  preload: { type: Array, default: () => [] }, // store อื่นที่ต้องโหลดมาใช้ร่วมกัน (เช่น ตัวเลือกใน select)
  // นิยามฟิลด์: { name, label, type, required, min, max, options, default, compute, format, form, table, disableOnEdit }
  fields: { type: Array, required: true },
})

const $q = useQuasar()
const search = ref('')
const dialog = ref(false)
const editingId = ref(null)
const form = ref({})

const formFields = computed(() => props.fields.filter((f) => f.form !== false))

const columns = computed(() => [
  ...props.fields
    .filter((f) => f.table !== false)
    .map((f) => ({
      name: f.name,
      label: f.label,
      align: f.type === 'number' || f.compute ? 'center' : 'left',
      sortable: true,
      field: (row) => (f.compute ? f.compute(row) : row[f.name]),
      format: (val, row) => {
        if (f.format) return f.format(val, row)
        if (f.options) return f.options.find((o) => o.value === val)?.label ?? val
        return val === '' || val === null || val === undefined ? '-' : val
      },
    })),
  { name: 'actions', label: '', align: 'right', field: 'id' },
])

function inputType(f) {
  if (f.type === 'number') return 'number'
  if (f.type === 'date') return 'date'
  if (f.type === 'datetime') return 'datetime-local'
  if (f.type === 'textarea') return 'textarea'
  return 'text'
}

function rulesFor(f) {
  const rules = []
  if (f.required) {
    rules.push((v) => (v !== '' && v !== null && v !== undefined) || `กรุณากรอก${f.label}`)
  }
  if (f.type === 'number') {
    if (f.min !== undefined) rules.push((v) => v === '' || Number(v) >= f.min || `${f.label}ต้องไม่น้อยกว่า ${f.min}`)
    if (f.max !== undefined) rules.push((v) => v === '' || Number(v) <= f.max || `${f.label}ต้องไม่เกิน ${f.max}`)
  }
  return rules
}

function emptyForm() {
  return Object.fromEntries(formFields.value.map((f) => [f.name, f.default ?? '']))
}

function openCreate() {
  editingId.value = null
  form.value = emptyForm()
  dialog.value = true
}

function openEdit(row) {
  editingId.value = row.id
  form.value = Object.fromEntries(formFields.value.map((f) => [f.name, row[f.name] ?? '']))
  dialog.value = true
}

function buildPayload() {
  const payload = {}
  for (const f of formFields.value) {
    const v = form.value[f.name]
    payload[f.name] = f.type === 'number' ? Number(v) : typeof v === 'string' ? v.trim() : v
  }
  return payload
}

async function onSubmit() {
  try {
    if (editingId.value) {
      await props.store.update(editingId.value, buildPayload())
      $q.notify({ type: 'positive', message: `แก้ไข${props.itemLabel}แล้ว`, position: 'top' })
    } else {
      await props.store.create(buildPayload())
      $q.notify({ type: 'positive', message: `เพิ่ม${props.itemLabel}แล้ว`, position: 'top' })
    }
    dialog.value = false
  } catch (err) {
    $q.notify({ type: 'negative', message: toMessage(err), position: 'top' })
  }
}

function confirmDelete(row) {
  $q.dialog({
    title: 'ยืนยันการลบ',
    message: `ต้องการลบ${props.itemLabel}นี้ใช่หรือไม่?`,
    cancel: { label: 'ยกเลิก', flat: true },
    ok: { label: 'ลบ', color: 'negative' },
    persistent: true,
  }).onOk(async () => {
    try {
      await props.store.remove(row.id)
      $q.notify({ type: 'positive', message: `ลบ${props.itemLabel}แล้ว`, position: 'top' })
    } catch (err) {
      $q.notify({ type: 'negative', message: toMessage(err), position: 'top' })
    }
  })
}

function load() {
  props.store.reset()
  props.store.fetchAll()
  props.preload.forEach((s) => s.fetchAll())
}

onMounted(load)
</script>
