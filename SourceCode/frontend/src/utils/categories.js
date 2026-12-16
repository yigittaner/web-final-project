// Backend'deki Category enum'ının arayüz karşılığı: kod → görünen ad + ikon.
// Sıra: filtre çiplerinde bu sırayla görünür.
import ForestIcon from "@mui/icons-material/Forest";
import HikingIcon from "@mui/icons-material/Hiking";
import DirectionsRunIcon from "@mui/icons-material/DirectionsRun";
import DirectionsBikeIcon from "@mui/icons-material/DirectionsBike";
import FitnessCenterIcon from "@mui/icons-material/FitnessCenter";

export const CATEGORIES = [
  { value: "CAMPING", label: "Camping", Icon: ForestIcon },
  { value: "HIKING", label: "Hiking", Icon: HikingIcon },
  { value: "RUNNING", label: "Running", Icon: DirectionsRunIcon },
  { value: "CYCLING", label: "Cycling", Icon: DirectionsBikeIcon },
  { value: "FITNESS", label: "Fitness", Icon: FitnessCenterIcon },
];

export function categoryInfo(value) {
  return CATEGORIES.find((c) => c.value === value) ?? { value, label: value, Icon: ForestIcon };
}
