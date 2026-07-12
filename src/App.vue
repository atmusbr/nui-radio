<script setup>
import { ref, computed, onMounted } from "vue";
import { vMaska } from "maska/vue";
import fetchNui from "@utils/fetchNui";
import registerTheme from "@utils/registerTheme";
import { theme } from "@stores/theme";
import { useNuiEvent } from "@composables/useNuiEvent";
import { useKeyboard } from "@composables/useKeyboard";
import { useDebounceFn } from "@vueuse/core";
import ActionButton from "@components/ActionButton.vue";
import Slider from "@components/Slider.vue";
import Scribble from "@icons/Scribble.vue";
import Radio from "@icons/Radio.vue";
import Mute from "@icons/Mute.vue";
import Close from "@icons/Close.vue";

const open = ref(false);
const frequency = ref("");
const volume = ref(0);
const current = ref(null);
const slots = ref(10);
const history = ref([]);

const displayedHistory = computed(() =>
  history.value.slice(0, parseInt(slots.value)),
);

const setVolumeDebounced = useDebounceFn((value) => {
  if (current.value !== null) fetchNui("SetVolume", { Volume: value });
}, 500);

const setVolume = (value) => {
  volume.value = value;
  setVolumeDebounced(value);
};

const connect = (freq) => {
  let value = frequency.value.replace(/\D/g, "");
  if (freq) value = freq.toString();
  if (!value) return;
  value = parseInt(value);
  if (value <= 0 || value === current.value) return;
  fetchNui("Connect", { Frequency: value }).then((ok) => {
    if (!ok) return;
    const index = history.value.indexOf(value);
    if (index !== -1) history.value.splice(index, 1);
    if (history.value.length >= parseInt(slots.value)) history.value.shift();
    if (slots.value > 0 && !history.value.includes(value))
      history.value.unshift(value);
    current.value = value;
    frequency.value = "";
  });
};

const disconnect = () => {
  fetchNui("Disconnect");
  current.value = null;
};

const removeFrequency = (freq) => {
  fetchNui("RemoveFrequency", { Frequency: freq }).then(() => {
    const index = history.value.indexOf(freq);
    if (index !== -1) history.value.splice(index, 1);
  });
};

useNuiEvent("Open", (payload) => {
  current.value = payload.Current || null;
  volume.value = payload.Volume || 0;
  slots.value = payload.Slots;
  history.value = Array.isArray(payload.History) ? payload.History : [];
  open.value = true;
});

useNuiEvent("Close", () => {
  open.value = false;
});

useKeyboard("Escape", () => {
  if (open.value) {
    fetchNui("Close");
    open.value = false;
  }
});

onMounted(() => {
  registerTheme({
    main: {
      rgb: true,
      fromTo: true,
      hover: true,
      grayscaleCheck: true,
      default: "#7826ff",
    },
    mainText: { rgb: true, default: "#ffffff" },
  });
});
</script>

<template>
  <div class="size-full flex items-center justify-center">
    <Transition name="fade">
      <div
        v-if="open"
        class="absolute z-0 top-0 left-0 size-full bg-default pointer-events-none"
      >
        <div class="opacity-50">
          <Scribble
            :class="[
              'absolute -top-[25rem] -left-[17.5rem] w-[50rem] h-[50rem] opacity-5',
              theme.grayscale ? 'text-white' : 'text-main',
            ]"
          />
          <div
            :class="[
              'absolute -top-[34.5rem] -left-[30rem] w-[60rem] h-[60rem] opacity-40',
              theme.grayscale
                ? 'bg-shadow-circle-grayscale'
                : 'bg-shadow-circle',
            ]"
          ></div>
          <Scribble
            :class="[
              'absolute -top-[29.5rem] -left-[25rem] w-[50rem] h-[50rem]',
              theme.grayscale ? 'text-white opacity-50' : 'text-main',
            ]"
          />
          <div
            :class="[
              'absolute -top-[17.5rem] -left-[15.5rem] w-[60rem] h-[60rem] opacity-20',
              theme.grayscale
                ? 'bg-shadow-circle-grayscale'
                : 'bg-shadow-circle',
            ]"
          ></div>
        </div>
      </div>
    </Transition>

    <Transition name="fade-left">
      <div
        v-if="open"
        class="absolute top-1/2 -translate-y-1/2 left-16 z-50 w-96 flex flex-col justify-center gap-2 h-full py-16 overflow-hidden"
      >
        <div class="max-h-full flex flex-col gap-4 overflow-hidden">
          <h1 class="font-extrabold text-4xl">RÁDIO</h1>

          <div class="space-y-2">
            <div
              :class="[
                'relative overflow-hidden bg-from/50 rounded-md flex items-center justify-between gap-4 focus-within:ring-1 transition',
                theme.grayscale
                  ? 'focus-within:ring-white'
                  : 'focus-within:ring-main',
              ]"
            >
              <label
                class="absolute top-3 left-5 text-white/50 text-xs pointer-events-none"
                >Frequência</label
              >
              <input
                v-model="frequency"
                v-maska="'0'"
                data-maska-tokens="0:\d:multiple"
                class="w-full pt-7 pb-3 pl-5 pr-16 bg-transparent placeholder:text-white/50"
                type="text"
                placeholder="Digite a frequência"
                @keypress.enter="connect()"
              />
              <ActionButton
                class="absolute top-1/2 -translate-y-1/2 right-5"
                type="primary"
                :icon="Radio"
                tooltip="Conectar rádio"
                @click="connect()"
              />
            </div>

            <template v-if="current">
              <div
                class="relative px-5 bg-from/50 rounded-md flex items-center justify-between gap-4"
              >
                <div>
                  <label class="absolute top-3 left-5 text-white/50 text-xs"
                    >Rádio conectada</label
                  >
                  <p class="pt-7 pb-3">{{ current }}</p>
                </div>
                <ActionButton
                  type="primary"
                  :icon="Mute"
                  tooltip="Desconectar rádio"
                  @click="disconnect"
                />
              </div>
              <Slider
                label="Volume"
                :model-value="volume"
                @update:model-value="setVolume"
              />
            </template>
          </div>

          <div
            v-if="displayedHistory.length > 0"
            class="flex-1 space-y-2 overflow-hidden flex flex-col"
          >
            <div class="flex items-center gap-2">
              <Radio
                :class="[
                  'size-5 min-w-5',
                  theme.grayscale ? 'text-white/30' : 'text-main',
                ]"
              />
              <h2>Últimas frequências conectadas</h2>
            </div>
            <div
              class="flex-1 space-y-2 overflow-hidden overflow-y-auto scrollbar-hide"
            >
              <div
                v-for="freq in displayedHistory"
                :key="`radio-frequency-${freq}`"
                class="relative px-5 bg-from/50 rounded-md flex items-center justify-between gap-4"
              >
                <div>
                  <label class="absolute top-3 left-5 text-white/50 text-xs"
                    >Frequência</label
                  >
                  <p class="pt-7 pb-3">{{ freq }}</p>
                </div>
                <div class="flex items-center gap-2">
                  <ActionButton
                    type="primary"
                    :icon="Radio"
                    tooltip="Conectar rádio"
                    @click="connect(freq)"
                  />
                  <ActionButton
                    type="destroy"
                    :icon="Close"
                    tooltip="Remover rádio"
                    @click="removeFrequency(freq)"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>
