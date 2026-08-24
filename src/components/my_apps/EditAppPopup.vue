<template>
  <Dialog
    v-model:visible="showEditAppPopup"
    modal
    :draggable="false"
    :header="t('contributions.action.edit-app')"
    :dismissableMask="true"
    :style="{ width: 'min(750px, 95vw)' }"
  >
    <div class="flex h-full w-full flex-col gap-4 text-[var(--text-color)]">
      <Tabs :value="props.initialTab">
        <TabList>
          <Tab value="app">{{ t('contributions.action.edit-app') }}</Tab>
          <Tab value="releases">{{ t('releases.title') }}</Tab>
        </TabList>

        <TabPanels>
          <TabPanel value="app">
            <div v-if="loadingApp" class="flex justify-center py-10">
              <ProgressSpinner style="width: 40px; height: 40px" />
            </div>

            <Message v-else-if="loadError" severity="error">
              {{ t('contributions.message.fetch-app-failure') }}
            </Message>

            <Message v-else-if="showMessage" :severity="message?.severity">
              {{ message?.text }}
            </Message>

            <div v-else class="flex flex-col gap-4 pt-4">
              <div class="flex max-h-[60vh] flex-col gap-6 overflow-y-auto pr-2">
                <section class="flex flex-col gap-4">
                  <h3 class="text-base font-semibold">
                    {{ t('contributions.action.section-general') }}
                  </h3>

                  <div class="flex flex-col">
                    <label for="app-name">{{ t('contributions.action.change-name') }}</label>
                    <InputText
                      id="app-name"
                      name="app-name"
                      class="w-full"
                      type="text"
                      maxlength="60"
                      v-model.trim="appForm.title"
                      :invalid="appForm.title.length > 0 && appForm.title.length < 5"
                      :placeholder="t('contributions.action.change-name-placeholder')"
                    />
                    <CharCount :current="appForm.title.length" :max="60" :min="5" />
                  </div>

                  <div class="flex flex-col">
                    <label for="app-desc">{{ t('publish.form-desc') }}</label>
                    <Textarea
                      id="app-desc"
                      name="app-desc"
                      class="w-full"
                      rows="3"
                      maxlength="250"
                      style="resize: none"
                      v-model.trim="appForm.shortDescription"
                      :invalid="
                        appForm.shortDescription.length > 0 && appForm.shortDescription.length < 10
                      "
                      :placeholder="t('publish.form-desc-ph')"
                    />
                    <CharCount :current="appForm.shortDescription.length" :max="250" :min="10" />
                  </div>

                  <div class="flex flex-wrap gap-6">
                    <div class="flex flex-col gap-1">
                      <label for="app-type">{{ t('publish.form-type') }}</label>
                      <Select
                        id="app-type"
                        class="w-[220px] text-start"
                        v-model="appForm.type"
                        :options="appTypeOptions"
                        optionLabel="name"
                        optionValue="value"
                        :placeholder="t('publish.form-type-ph')"
                      />
                    </div>
                    <div class="flex flex-col gap-1">
                      <label for="app-year">{{ t('contributions.action.change-year') }}</label>
                      <InputNumber
                        id="app-year"
                        class="w-[140px]"
                        v-model="appForm.releaseYear"
                        :min="1970"
                        :max="maxReleaseYear"
                        :useGrouping="false"
                      />
                    </div>
                  </div>
                </section>

                <section class="flex flex-col gap-4">
                  <h3 class="text-base font-semibold">
                    {{ t('contributions.action.section-classification') }}
                  </h3>

                  <div class="flex flex-col gap-1">
                    <label for="app-esrb">{{ t('publish.form-esrb') }}</label>
                    <Select
                      id="app-esrb"
                      class="w-full max-w-[400px] text-start"
                      v-model="appForm.esrbRating"
                      :options="ESRB_RATINGS"
                      optionLabel="name"
                      optionValue="value"
                      :placeholder="t('publish.form-esrb-ph')"
                    >
                      <template #option="slotProps">
                        <div class="flex items-center gap-2">
                          <img
                            v-if="slotProps.option.imageURL"
                            :src="slotProps.option.imageURL"
                            alt=""
                            class="h-6 w-6"
                          />
                          <span>{{ slotProps.option.name }}</span>
                        </div>
                      </template>
                      <template #value>
                        <div v-if="selectedEsrb" class="flex items-center gap-2">
                          <img
                            v-if="selectedEsrb.imageURL"
                            :src="selectedEsrb.imageURL"
                            alt=""
                            class="h-6 w-6"
                          />
                          <span>{{ selectedEsrb.name }}</span>
                        </div>
                        <span v-else>{{ t('publish.form-esrb-ph') }}</span>
                      </template>
                    </Select>
                  </div>

                  <div class="flex flex-col gap-1">
                    <label>{{ t('publish.form-platforms') }}</label>
                    <div class="flex flex-wrap gap-4 accent-[var(--primary-color)]">
                      <div
                        v-for="platform in PLATFORMS"
                        :key="platform.id"
                        class="inline-flex items-center gap-2"
                      >
                        <Checkbox
                          v-model="appForm.platforms"
                          :inputId="`edit-${platform.value}`"
                          :value="platform.value"
                        />
                        <font-awesome-icon class="w-5" :icon="platform.icon" />
                        <label class="cursor-pointer" :for="`edit-${platform.value}`">
                          {{ platform.name }}
                        </label>
                      </div>
                    </div>
                  </div>

                  <div class="flex flex-col">
                    <label for="app-tags">{{ t('publish.form-tags') }}</label>
                    <InputText
                      id="app-tags"
                      class="w-full max-w-[400px]"
                      v-model="tagText"
                      maxlength="15"
                      :placeholder="t('publish.form-tags-ph')"
                      @keyup.enter="addTag"
                      @change="addTag"
                    />
                    <CharCount :current="tagText.length" :max="15" :min="3" />
                    <div v-if="appForm.tags.length" class="flex flex-wrap gap-2 pt-1">
                      <Chip
                        v-for="tag in appForm.tags"
                        :key="tag"
                        class="leading-4"
                        :label="tag"
                        removable
                        @remove="removeTag(tag)"
                      />
                    </div>
                  </div>
                </section>

                <section class="flex flex-col gap-4">
                  <h3 class="text-base font-semibold">
                    {{ t('contributions.action.section-content') }}
                  </h3>

                  <div class="flex flex-col">
                    <label for="app-long-desc">
                      {{ t('contributions.action.change-long-desc') }}
                    </label>
                    <span class="text-sm text-[var(--text-color-light)]">
                      {{ t('contributions.action.change-long-desc-help') }}
                    </span>
                    <Textarea
                      id="app-long-desc"
                      class="mt-1 w-full"
                      rows="5"
                      maxlength="2000"
                      style="resize: none"
                      v-model="appForm.longDescription"
                      :placeholder="t('contributions.action.change-long-desc-placeholder')"
                    />
                    <CharCount :current="appForm.longDescription.length" :max="2000" />
                  </div>

                  <div class="flex flex-col">
                    <div class="flex w-full flex-wrap items-center justify-between gap-2 pb-2">
                      <label for="app-doc">{{ t('publish.form-doc') }}</label>
                      <Button
                        type="button"
                        size="small"
                        variant="outlined"
                        :label="
                          showDocPreview
                            ? t('publish.form-doc-edit')
                            : t('publish.form-doc-preview')
                        "
                        @click="showDocPreview = !showDocPreview"
                      >
                        <template #icon>
                          <font-awesome-icon :icon="showDocPreview ? 'pen-to-square' : 'eye'" />
                        </template>
                      </Button>
                    </div>
                    <Textarea
                      v-if="!showDocPreview"
                      id="app-doc"
                      class="w-full"
                      rows="10"
                      style="resize: none"
                      v-model="appForm.repoDoc"
                      :placeholder="t('publish.form-doc-ph')"
                    />
                    <MarkdownPreview
                      v-else
                      :source="appForm.repoDoc"
                      container-class="min-h-[250px] max-h-[500px] w-full overflow-y-auto rounded-lg border border-[var(--border-color-subtle)] bg-[var(--background-color)] p-4"
                    />
                  </div>
                </section>

                <section class="flex h-auto w-full flex-col items-start">
                  <div class="flex w-full items-center justify-between">
                    <h3 class="text-base font-semibold">
                      {{ t('contributions.action.change-thumbnail') }}
                    </h3>
                    <span v-if="images.length > 0" class="text-sm text-[var(--text-color-light)]">
                      {{ t('publish.images-total') }} {{ images.length }}
                    </span>
                  </div>
                  <span class="text-sm text-[var(--text-color-light)]">
                    {{ t('contributions.action.images-help') }}
                  </span>

                  <section
                    class="mt-2 w-full rounded-md bg-[var(--background-secondary-color)] p-4"
                  >
                    <div
                      v-if="images.length === 0"
                      class="flex items-center gap-2 text-sm text-[var(--text-color-light)]"
                    >
                      <font-awesome-icon :icon="['fas', 'info-circle']" />
                      <span>{{ t('publish.form-image-text') }}</span>
                    </div>

                    <div v-else class="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      <div
                        v-for="(url, i) in images"
                        :key="url + i"
                        class="group relative overflow-hidden rounded-lg border-2 transition-colors duration-200"
                        :class="
                          appImage === url
                            ? 'border-[var(--primary-color)] shadow-[0_0_10px_rgba(250,94,21,0.4)]'
                            : 'border-white/10 hover:border-white/30'
                        "
                      >
                        <button
                          type="button"
                          class="block w-full focus:outline-none"
                          @click="appImage = url"
                        >
                          <img
                            :src="url"
                            :alt="`Image ${i + 1}`"
                            class="aspect-video h-[100px] w-full object-cover"
                          />
                          <div
                            v-if="appImage === url"
                            class="absolute inset-0 flex items-center justify-center bg-black/20"
                          >
                            <font-awesome-icon
                              :icon="['fas', 'circle-check']"
                              class="text-lg text-[var(--primary-color)]"
                            />
                          </div>
                        </button>
                        <button
                          type="button"
                          class="absolute top-1 right-1 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100 hover:bg-red-600/80 focus:opacity-100"
                          v-tooltip.top="t('actions.delete')"
                          @click="removeImage(i)"
                        >
                          <font-awesome-icon :icon="['fas', 'trash']" />
                        </button>
                      </div>

                      <button
                        v-if="images.length < maxImages"
                        type="button"
                        class="flex aspect-video h-[100px] w-full flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-white/20 text-sm text-[var(--text-color-light)] transition-colors duration-200 hover:border-white/40 hover:text-[var(--text-color)]"
                        @click="showImagesPopup = true"
                      >
                        <font-awesome-icon :icon="['fas', 'plus']" />
                        <span>{{ t('publish.form-add-image') }}</span>
                      </button>
                    </div>

                    <div v-if="images.length === 0" class="mt-3 flex justify-center">
                      <Button
                        @click="showImagesPopup = true"
                        :label="t('publish.form-add-image')"
                        size="small"
                        variant="outlined"
                      />
                    </div>
                  </section>

                  <ImagesPopUp
                    v-if="showImagesPopup"
                    v-model="showImagesPopup"
                    :images="images"
                    width="800px"
                    @add-image="(url: string) => images.push(url)"
                  />
                </section>
              </div>

              <footer class="flex justify-center">
                <Button
                  :disabled="!isAppFormValid"
                  :loading="savingApp"
                  data-test="update-app-button"
                  :label="t('contributions.update')"
                  @click="onUpdateApp"
                />
              </footer>
            </div>
          </TabPanel>

          <TabPanel value="releases">
            <div class="flex flex-col gap-4 pt-4">
              <div class="flex items-center justify-between">
                <span class="text-lg font-semibold">{{ t('releases.title') }}</span>
                <Button
                  :label="t('releases.add')"
                  size="small"
                  @click="resetForm(), (showReleaseForm = true)"
                  :outlined="showReleaseForm && !editingRelease"
                  :disabled="showReleaseForm && !editingRelease"
                />
              </div>

              <div
                v-if="showReleaseForm"
                class="flex flex-col gap-3 rounded-lg border border-[var(--surface-border)] p-4"
              >
                <div class="flex gap-3">
                  <div class="flex flex-1 flex-col gap-1">
                    <label class="text-sm">{{ t('releases.name') }} *</label>
                    <InputText
                      v-model="form.title"
                      :placeholder="t('releases.name')"
                      class="w-full"
                    />
                  </div>
                  <div class="flex flex-1 flex-col gap-1">
                    <label class="text-sm">{{ t('releases.version') }} *</label>
                    <InputText v-model="form.version" placeholder="v1.0.0" class="w-full" />
                  </div>
                </div>
                <div class="flex flex-col gap-1">
                  <label class="text-sm">{{ t('releases.short-description') }} *</label>
                  <InputText
                    v-model="form.shortDescription"
                    :placeholder="t('releases.short-description')"
                    class="w-full"
                  />
                </div>
                <div class="flex gap-3">
                  <div class="flex flex-1 flex-col gap-1">
                    <label class="text-sm">{{ t('releases.date') }} *</label>
                    <DatePicker v-model="form.releaseDate" dateFormat="yy-mm-dd" class="w-full" />
                  </div>
                  <div class="flex flex-1 flex-col gap-1">
                    <label class="text-sm">{{ t('releases.download-url') }} *</label>
                    <InputText
                      v-model="form.downloadUrl"
                      placeholder="https://..."
                      class="w-full"
                      :invalid="submitted && !form.downloadUrl.trim()"
                    />
                  </div>
                </div>
                <div class="flex flex-col gap-1">
                  <label class="text-sm">{{ t('releases.release-notes') }}</label>
                  <Textarea v-model="form.releaseNotes" rows="3" class="w-full" autoResize />
                </div>
                <div class="flex justify-end gap-2">
                  <Button
                    :label="t('releases.cancel')"
                    variant="outlined"
                    size="small"
                    @click="resetForm"
                  />
                  <Button
                    :label="t('releases.save')"
                    size="small"
                    :loading="submitting"
                    :disabled="!isFormValid"
                    @click="onSubmitRelease"
                  />
                </div>
              </div>

              <div v-if="loadingReleases" class="flex justify-center py-6">
                <ProgressSpinner style="width: 40px; height: 40px" />
              </div>

              <DataTable
                v-else
                :value="releases"
                :rows="10"
                paginator
                :rowsPerPageOptions="[5, 10, 20]"
                size="small"
              >
                <template #empty>
                  <EmptyState :icon="['fas', 'code-branch']" :title="t('releases.empty')" />
                </template>
                <Column field="title" :header="t('releases.name')" />
                <Column field="version" :header="t('releases.version')" />
                <Column field="status" :header="t('releases.status')">
                  <template #body="{ data }">
                    <Tag
                      :value="statusLabel(data.status)"
                      :severity="statusSeverity(data.status)"
                    />
                  </template>
                </Column>
                <Column field="releaseDate" :header="t('releases.date')">
                  <template #body="{ data }">
                    {{ formatDate(data.releaseDate) }}
                  </template>
                </Column>
                <Column
                  field="actions"
                  :header="t('contributions.app-table.actions')"
                  headerClass="flex justify-center"
                >
                  <template #body="{ data }">
                    <div class="flex justify-center gap-1">
                      <Button
                        variant="text"
                        size="small"
                        v-tooltip.top="t('actions.edit')"
                        @click="onEditRelease(data)"
                      >
                        <font-awesome-icon :icon="['fas', 'pen']" />
                      </Button>
                      <Button
                        variant="text"
                        size="small"
                        v-tooltip.top="t('actions.delete')"
                        @click="onDeleteRelease(data)"
                        :loading="deletingReleaseId === data.id"
                      >
                        <font-awesome-icon :icon="['fas', 'trash']" />
                      </Button>
                    </div>
                  </template>
                </Column>
              </DataTable>
            </div>
          </TabPanel>
        </TabPanels>
      </Tabs>
    </div>

    <Dialog
      v-model:visible="showDeleteConfirm"
      modal
      :draggable="false"
      :header="t('actions.delete')"
      :dismissableMask="true"
      :style="{ width: 'min(400px, 90vw)' }"
    >
      <div class="flex flex-col items-center gap-4 py-2 text-[var(--text-color)]">
        <p class="text-center">{{ t('releases.confirm-delete') }}</p>
        <p v-if="releaseToDelete" class="text-center text-sm font-semibold">
          "{{ releaseToDelete.title }}" ({{ releaseToDelete.version }})
        </p>
        <div class="flex gap-2">
          <Button
            :label="t('releases.cancel')"
            variant="outlined"
            size="small"
            @click="showDeleteConfirm = false"
          />
          <Button
            :label="t('actions.delete')"
            severity="danger"
            size="small"
            :loading="deletingReleaseId === releaseToDelete?.id"
            @click="confirmDeleteRelease"
          />
        </div>
      </div>
    </Dialog>
  </Dialog>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useToast } from 'primevue/usetoast'
import Dialog from 'primevue/dialog'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import InputNumber from 'primevue/inputnumber'
import Select from 'primevue/select'
import Checkbox from 'primevue/checkbox'
import Chip from 'primevue/chip'
import Message from 'primevue/message'
import ImagesPopUp from '@/components/publish/ImagesPopUp.vue'
import MarkdownPreview from '@/components/common/MarkdownPreview.vue'
import CharCount from '@/components/common/CharCount.vue'
import Tabs from 'primevue/tabs'
import TabList from 'primevue/tablist'
import Tab from 'primevue/tab'
import TabPanels from 'primevue/tabpanels'
import TabPanel from 'primevue/tabpanel'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import DatePicker from 'primevue/datepicker'
import Textarea from 'primevue/textarea'
import ProgressSpinner from 'primevue/progressspinner'
import EmptyState from '@/components/common/EmptyState.vue'
import { useApp } from '@/composables/app'
import { APP_TYPES } from '@/catalogs/appTypes'
import { ESRB_RATINGS } from '@/catalogs/esrbRatings'
import { PLATFORMS } from '@/catalogs/platforms'
import type { Repository } from '@/types/models/repository'
import type { Release, ReleaseStatus } from '@/types/models/release'
import type { AppTypeLabel } from '@/types/models/appType'
import { EsrbRatingValue } from '@/types/models/esrb'
import type { PlatformValue } from '@/types/models/platform'
import type { FullPublicationResponseDto } from '@/types/models/publication'
import { getPublicationFull } from '@/api/publications'
import {
  getReleases,
  createRelease,
  updateRelease,
  deleteRelease,
  updatePublicationDetails
} from '@/api/publicationDetails'

const { t } = useI18n()
const toast = useToast()

const props = withDefaults(
  defineProps<{
    app: Repository
    initialTab?: string
  }>(),
  {
    initialTab: 'app'
  }
)

const app = ref(props.app)
const appImage = ref('')
const showMessage = ref<boolean>(false)
const images = ref<string[]>([])
const showImagesPopup = ref(false)
const maxImages = 15
const loadingApp = ref(false)
const loadError = ref(false)
const savingApp = ref(false)
const showDocPreview = ref(false)
const tagText = ref('')
const maxReleaseYear = new Date().getFullYear() + 5

const appForm = ref({
  title: '',
  shortDescription: '',
  type: 'videogame' as AppTypeLabel,
  esrbRating: EsrbRatingValue.RATING_PENDING as EsrbRatingValue,
  platforms: [] as PlatformValue[],
  tags: [] as string[],
  releaseYear: new Date().getFullYear(),
  longDescription: '',
  repoDoc: ''
})

const showEditAppPopup = defineModel('showEditAppPopup', {
  type: Boolean,
  required: true
})

const apps = defineModel('apps', {
  type: Array as () => Repository[],
  required: true
})

const emit = defineEmits<{ updated: [] }>()

const { message, updateAppEverywhere } = useApp(apps)

const appTypeOptions = computed(() =>
  APP_TYPES.map((type) => ({ value: type.label, name: t(`publish.form-type-${type.label}`) }))
)

const selectedEsrb = computed(() =>
  ESRB_RATINGS.find((rating) => rating.value === appForm.value.esrbRating)
)

const isAppFormValid = computed(() => {
  const { title, shortDescription, platforms } = appForm.value
  return (
    title.length >= 5 &&
    title.length <= 60 &&
    shortDescription.length >= 10 &&
    shortDescription.length <= 250 &&
    platforms.length > 0
  )
})

const loadApp = async () => {
  loadingApp.value = true
  loadError.value = false
  try {
    const response = await getPublicationFull(String(app.value.repoId))
    const { publication, details } = response.data as unknown as FullPublicationResponseDto

    appForm.value = {
      title: publication.title ?? '',
      shortDescription: publication.shortDescription ?? '',
      type: publication.type ?? 'videogame',
      esrbRating: publication.esrbRating ?? EsrbRatingValue.RATING_PENDING,
      platforms: [...(publication.platforms ?? [])],
      tags: [...(publication.tags ?? [])],
      releaseYear: publication.releaseYear ?? new Date().getFullYear(),
      longDescription: details?.longDescription ?? '',
      repoDoc: details?.repoDoc ?? ''
    }
    appImage.value = publication.thumbnailUrl ?? ''
    images.value = [...(details?.images ?? [])]
  } catch {
    loadError.value = true
  } finally {
    loadingApp.value = false
  }
}

const addTag = () => {
  const tag = tagText.value.trim()
  if (tag.length < 3 || tag.length > 15 || appForm.value.tags.includes(tag)) return
  appForm.value.tags.push(tag)
  tagText.value = ''
}

const removeTag = (tag: string) => {
  appForm.value.tags = appForm.value.tags.filter((current) => current !== tag)
}

const removeImage = (index: number) => {
  const removed = images.value[index]
  images.value.splice(index, 1)
  if (appImage.value === removed) {
    appImage.value = images.value[0] ?? ''
  }
}

const onUpdateApp = async () => {
  savingApp.value = true
  const success = await updateAppEverywhere(app.value.repoId, {
    title: appForm.value.title,
    shortDescription: appForm.value.shortDescription,
    type: appForm.value.type,
    esrbRating: appForm.value.esrbRating,
    platforms: appForm.value.platforms,
    tags: appForm.value.tags,
    releaseYear: appForm.value.releaseYear,
    thumbnailUrl: appImage.value
  })
  if (success) {
    try {
      await updatePublicationDetails(String(app.value.repoId), {
        longDescription: appForm.value.longDescription,
        repoDoc: appForm.value.repoDoc,
        images: images.value
      })
    } catch {
      message.value = {
        severity: 'warn',
        text: t('contributions.message.update-details-failure')
      }
    }
    emit('updated')
  }
  savingApp.value = false
  showMessage.value = true
}

// Releases state
const releases = ref<Release[]>([])
const loadingReleases = ref(false)
const showReleaseForm = ref(false)
const submitting = ref(false)

const editingRelease = ref<Release | null>(null)
const deletingReleaseId = ref<string | null>(null)
const showDeleteConfirm = ref(false)
const releaseToDelete = ref<Release | null>(null)
const submitted = ref(false)

const form = ref({
  title: '',
  version: '',
  shortDescription: '',
  releaseNotes: '',
  releaseDate: null as Date | null,
  downloadUrl: ''
})

const isFormValid = computed(
  () =>
    form.value.title.trim() !== '' &&
    form.value.version.trim() !== '' &&
    form.value.shortDescription.trim() !== '' &&
    form.value.releaseDate !== null &&
    form.value.downloadUrl.trim() !== ''
)

const resetForm = () => {
  form.value = {
    title: '',
    version: '',
    shortDescription: '',
    releaseNotes: '',
    releaseDate: null,
    downloadUrl: ''
  }
  submitted.value = false
  showReleaseForm.value = false
  editingRelease.value = null
}

const onEditRelease = (release: Release) => {
  editingRelease.value = release
  form.value = {
    title: release.title,
    version: release.version,
    shortDescription: release.shortDescription,
    releaseNotes: release.releaseNotes ?? '',
    releaseDate: new Date(release.releaseDate),
    downloadUrl: release.downloadUrl ?? ''
  }
  showReleaseForm.value = true
}

const fetchReleases = async () => {
  loadingReleases.value = true
  try {
    const result = await getReleases(String(app.value.repoId))
    releases.value = result.data
  } catch {
    // Non-fatal: releases list stays empty, user can still add new ones
  } finally {
    loadingReleases.value = false
  }
}

const onSubmitRelease = async () => {
  submitted.value = true
  if (!isFormValid.value || !form.value.releaseDate) return
  submitting.value = true
  try {
    if (editingRelease.value) {
      await updateRelease(editingRelease.value.id, {
        title: form.value.title,
        version: form.value.version,
        shortDescription: form.value.shortDescription,
        releaseNotes: form.value.releaseNotes,
        releaseDate: form.value.releaseDate.toISOString(),
        downloadUrl: form.value.downloadUrl.trim()
      })
      toast.add({ severity: 'success', summary: t('releases.updated'), life: 3000 })
    } else {
      await createRelease(String(app.value.repoId), {
        title: form.value.title,
        version: form.value.version,
        shortDescription: form.value.shortDescription,
        ...(form.value.releaseNotes ? { releaseNotes: form.value.releaseNotes } : {}),
        releaseDate: form.value.releaseDate.toISOString(),
        downloadUrl: form.value.downloadUrl.trim()
      })
      toast.add({ severity: 'success', summary: t('releases.added'), life: 3000 })
    }
    resetForm()
    await fetchReleases()
  } catch {
    toast.add({
      severity: 'error',
      summary: editingRelease.value ? t('releases.update-error') : t('releases.error'),
      life: 4000
    })
  } finally {
    submitting.value = false
  }
}

const onDeleteRelease = (release: Release) => {
  releaseToDelete.value = release
  showDeleteConfirm.value = true
}

const confirmDeleteRelease = async () => {
  if (!releaseToDelete.value) return
  deletingReleaseId.value = releaseToDelete.value.id
  try {
    await deleteRelease(releaseToDelete.value.id)
    toast.add({ severity: 'success', summary: t('releases.deleted'), life: 3000 })
    showDeleteConfirm.value = false
    releaseToDelete.value = null
    await fetchReleases()
  } catch {
    toast.add({ severity: 'error', summary: t('releases.delete-error'), life: 4000 })
  } finally {
    deletingReleaseId.value = null
  }
}

const statusLabel = (status: ReleaseStatus): string => {
  const map: Record<ReleaseStatus, string> = {
    pending: t('releases.status-pending'),
    approved: t('releases.status-approved'),
    suspended: t('releases.status-suspended')
  }
  return map[status] ?? status
}

const statusSeverity = (status: ReleaseStatus): string => {
  const map: Record<ReleaseStatus, string> = {
    pending: 'warn',
    approved: 'success',
    suspended: 'danger'
  }
  return map[status] ?? 'secondary'
}

const formatDate = (dateStr: string): string => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleDateString()
}

// Load publication, details and releases when the popup opens (immediate for v-if mount case)
watch(
  showEditAppPopup,
  (visible) => {
    if (visible) {
      showMessage.value = false
      showDocPreview.value = false
      tagText.value = ''
      loadApp()
      fetchReleases()
    }
  },
  { immediate: true }
)
</script>

<style scoped></style>
