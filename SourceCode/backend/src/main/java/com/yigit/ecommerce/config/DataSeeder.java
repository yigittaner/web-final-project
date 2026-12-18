package com.yigit.ecommerce.config;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.Objects;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.yigit.ecommerce.entity.Category;
import com.yigit.ecommerce.entity.Product;
import com.yigit.ecommerce.repository.ProductRepository;

/**
 * Örnek ürünler (30 adet, her kategoriden 6). Uygulama her açıldığında (isme göre):
 *  - Veritabanında OLMAYAN ürün eklenir → proje yeni bir bilgisayarda (ör. hocanın) ilk açıldığında vitrin dolu görünür.
 *  - OLAN ürünün sadece tanıtım bilgileri (açıklama, marka, görsel, renkler, numaralar) listeyle eşitlenir.
 *    Stok ve fiyata dokunulmaz; admin'in eklediği (listede olmayan) ürünlere hiç dokunulmaz.
 *
 * imageUrl: frontend/public/images/ altındaki dosya. Dosya yoksa arayüz kategori ikonunu gösterir.
 */
@Component
public class DataSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    // Tek bir örnek ürünün bilgileri (fiyat String: BigDecimal'e kayıpsız çevrilsin diye)
    private record Seed(String name, String description, String brand, String price,
                        int stock, Category category, String image,
                        List<String> colors, List<String> sizes) {
        // Seçeneksiz ürünler için kısa yapıcı: renk ve numara listesi boş
        Seed(String name, String description, String brand, String price,
             int stock, Category category, String image) {
            this(name, description, brand, price, stock, category, image, List.of(), List.of());
        }

        // Sadece renkli ürünler için
        Seed(String name, String description, String brand, String price,
             int stock, Category category, String image, List<String> colors) {
            this(name, description, brand, price, stock, category, image, colors, List.of());
        }
    }

    // Ayakkabı numaraları (stok numaralar arasında ortak)
    private static final List<String> SHOE_SIZES = List.of("40", "41", "42", "43", "44", "45");

    // Eski ad → yeni ad. Ürün yeniden adlandırıldıysa mevcut kayıt yeni ada taşınır (yeni ürün açılmaz).
    private static final Map<String, String> RENAMED = Map.of(
            "Resistance Bands Set", "Power Resistance Band");

    // Stoklar bilerek karışık: bazıları 0 ("Out of stock"), bazıları 1-3 ("Only N left!")
    private static final List<Seed> SEEDS = List.of(
            // ---------- CAMPING ----------
            new Seed("2-Person Dome Tent", "Waterproof (3000 mm) dome tent with two doors and quick-pitch color-coded poles. Packed weight 2.4 kg.",
                    "TrailPeak", "2499.90", 12, Category.CAMPING, "tent.jpg"),
            new Seed("Mummy Sleeping Bag -5°C", "Synthetic-fill mummy bag rated to -5°C comfort, with draft collar and compression sack.",
                    "NordCamp", "1349.00", 3, Category.CAMPING, "sleeping-bag.jpg",
                    List.of("Charcoal", "Forest Green", "Petrol Blue")),
            new Seed("Portable Gas Stove", "Compact single-burner stove with piezo ignition. Boils 1 L of water in about 4 minutes.",
                    "FlameOn", "649.50", 25, Category.CAMPING, "stove.jpg"),
            new Seed("LED Camping Lantern", "Rechargeable 400-lumen lantern with three brightness modes and a 20-hour battery.",
                    "Lumio", "389.90", 0, Category.CAMPING, "lantern.jpg"),
            new Seed("Folding Camp Chair", "Steel-frame camping chair with cup holder and side pocket. Supports up to 120 kg.",
                    "NordCamp", "799.00", 18, Category.CAMPING, "camp-chair.jpg"),
            new Seed("Self-Inflating Sleeping Pad", "5 cm thick foam pad that inflates itself in minutes. R-value 3.5 for three-season use.",
                    "TrailPeak", "1199.00", 7, Category.CAMPING, "sleeping-pad.jpg"),

            // ---------- HIKING ----------
            new Seed("Waterproof Hiking Boots", "Mid-cut leather boots with a waterproof membrane and grippy Vibram-style outsole.",
                    "Ridgeline", "3199.00", 8, Category.HIKING, "boots.jpg", List.of(), SHOE_SIZES),
            new Seed("40L Trekking Backpack", "Ventilated back panel, adjustable torso length, rain cover included.",
                    "TrailPeak", "1899.00", 2, Category.HIKING, "backpack.jpg"),
            new Seed("Carbon Trekking Poles (Pair)", "Ultralight carbon poles with cork grips and quick-lock adjustment.",
                    "Ridgeline", "1150.00", 15, Category.HIKING, "poles.jpg"),
            new Seed("Rechargeable Headlamp", "350-lumen headlamp with red light mode and USB-C charging. Weighs only 75 g.",
                    "Lumio", "549.90", 22, Category.HIKING, "headlamp.jpg"),
            new Seed("Insulated Water Bottle 750 ml", "Double-wall stainless steel bottle. Keeps drinks cold for 24 hours, hot for 12.",
                    "Ridgeline", "429.00", 40, Category.HIKING, "water-bottle.jpg"),
            new Seed("Waterproof Rain Jacket", "Breathable 2.5-layer shell with pit zips and an adjustable hood. Packs into its own pocket.",
                    "NordCamp", "2349.00", 1, Category.HIKING, "rain-jacket.jpg"),

            // ---------- RUNNING ----------
            new Seed("Trail Running Shoes", "Lightweight shoes with rock plate and aggressive lugs for technical trails.",
                    "Swiftfoot", "2249.90", 3, Category.RUNNING, "trail-shoes.jpg", List.of(), SHOE_SIZES),
            new Seed("Running Hydration Vest", "5 L vest with two soft flasks and stretch pockets for your phone and gels.",
                    "Swiftfoot", "1099.00", 10, Category.RUNNING, "hydration-vest.jpg"),
            new Seed("GPS Running Watch", "Tracks pace, distance and heart rate. Up to 14 days of battery in smartwatch mode.",
                    "Pulsar", "5499.00", 5, Category.RUNNING, "gps-watch.jpg"),
            new Seed("Road Running Shoes", "Cushioned daily trainer with breathable knit upper and responsive foam midsole.",
                    "Swiftfoot", "1999.00", 14, Category.RUNNING, "road-shoes.jpg", List.of(), SHOE_SIZES),
            new Seed("Running Armband Phone Holder", "Sweat-resistant armband that fits phones up to 6.9 inches, with a key pocket.",
                    "Pulsar", "249.90", 35, Category.RUNNING, "armband.jpg"),
            new Seed("Reflective Running Vest", "High-visibility vest with 360° reflective strips for running at night.",
                    "Swiftfoot", "299.00", 0, Category.RUNNING, "reflective-vest.jpg"),

            // ---------- CYCLING ----------
            new Seed("Mountain Bike Helmet", "In-mold helmet with adjustable visor and rotational impact protection.",
                    "Velox", "1499.00", 6, Category.CYCLING, "helmet.jpg"),
            new Seed("Bike Repair Multi-Tool", "16-in-1 tool with hex keys, chain breaker and tire levers.",
                    "Velox", "429.90", 30, Category.CYCLING, "multitool.jpg"),
            new Seed("Cycling Gloves", "Half-finger gloves with gel padding on the palm and a terry thumb for wiping sweat.",
                    "Velox", "349.00", 20, Category.CYCLING, "cycling-gloves.jpg",
                    List.of("Blue", "Black", "Red", "Navy", "White", "Lavender")),
            new Seed("USB Rechargeable Bike Light Set", "Front 800-lumen and rear 50-lumen lights with quick-release mounts.",
                    "Lumio", "699.00", 9, Category.CYCLING, "bike-lights.jpg"),
            new Seed("Mini Floor Pump", "Portable pump with pressure gauge, fits both Presta and Schrader valves.",
                    "Velox", "529.00", 2, Category.CYCLING, "bike-pump.jpg"),
            new Seed("Cycling Sunglasses", "Wraparound sunglasses with UV400 polarized lenses and rubber nose pads.",
                    "Pulsar", "899.00", 11, Category.CYCLING, "cycling-glasses.jpg"),

            // ---------- FITNESS ----------
            new Seed("Adjustable Dumbbell 2-24 kg", "Change weight in seconds with the dial system. Replaces 15 pairs of dumbbells.",
                    "IronCore", "4590.00", 4, Category.FITNESS, "dumbbell.jpg"),
            new Seed("Non-Slip Yoga Mat", "6 mm cushioned mat with alignment lines and a carry strap.",
                    "Flowly", "549.00", 20, Category.FITNESS, "yoga-mat.jpg"),
            new Seed("Power Resistance Band", "Natural latex loop band for pull-up assistance, stretching and strength training. "
                    + "Each color is a different resistance: Yellow 5-15 kg, Red 10-25 kg, Black 15-35 kg, "
                    + "Purple 25-50 kg, Green 35-60 kg, Blue 45-80 kg.",
                    "IronCore", "249.90", 25, Category.FITNESS, "resistance-band.jpg",
                    List.of("Yellow", "Red", "Black", "Purple", "Green", "Blue")),
            new Seed("Kettlebell 12 kg", "Cast-iron kettlebell with a wide, powder-coated handle for a secure grip.",
                    "IronCore", "899.00", 3, Category.FITNESS, "kettlebell.jpg"),
            new Seed("Speed Jump Rope", "Adjustable steel cable rope with ball-bearing handles for fast double-unders.",
                    "Flowly", "199.90", 0, Category.FITNESS, "jump-rope.jpg"),
            new Seed("Foam Roller", "High-density foam roller (33 cm) for muscle recovery after workouts.",
                    "Flowly", "329.00", 14, Category.FITNESS, "foam-roller.jpg",
                    List.of("Blue", "Black", "Gray", "Orange", "Pink", "Mint", "Teal", "Olive", "Light Blue"))
    );

    private final ProductRepository productRepository;

    public DataSeeder(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        // 1) Adı değişen ürünler: eski kaydı yeni ada taşı (stok, sorular ve siparişler korunur)
        RENAMED.forEach((oldName, newName) ->
                productRepository.findByName(oldName)
                        .filter(p -> !productRepository.existsByName(newName))
                        .ifPresent(p -> {
                            p.setName(newName);
                            // Ürün değiştiği için (set → tek band) fiyat da yeni ürünün fiyatı olur
                            SEEDS.stream().filter(s -> s.name().equals(newName)).findFirst()
                                    .ifPresent(s -> p.setPrice(new BigDecimal(s.price())));
                        }));

        int added = 0;
        int updated = 0;
        for (Seed s : SEEDS) {
            var existing = productRepository.findByName(s.name());
            if (existing.isEmpty()) {
                productRepository.save(toProduct(s));
                added++;
            } else if (syncDetails(existing.get(), s)) {
                // 2) Var olan ürün: sadece tanıtım bilgileri eşitlenir. Stok ve fiyata DOKUNULMAZ
                //    (stok siparişlerle ve admin panelinden değişir; açılışta sıfırlanmamalı)
                updated++;
            }
        }
        if (added > 0 || updated > 0) {
            log.info("Örnek ürünler: {} eklendi, {} güncellendi (toplam ürün: {})",
                    added, updated, productRepository.count());
        }
    }

    /** Açıklama, marka, görsel, renk ve numaraları listedekiyle aynı yapar. Bir şey değiştiyse true. */
    private static boolean syncDetails(Product p, Seed s) {
        String imageUrl = "/images/" + s.image();
        boolean changed = !Objects.equals(p.getDescription(), s.description())
                || !Objects.equals(p.getBrand(), s.brand())
                || !Objects.equals(p.getImageUrl(), imageUrl)
                || !p.getColors().equals(s.colors())
                || !p.getSizes().equals(s.sizes());
        if (changed) {
            p.setDescription(s.description());
            p.setBrand(s.brand());
            p.setImageUrl(imageUrl);
            p.getColors().clear();
            p.getColors().addAll(s.colors());
            p.getSizes().clear();
            p.getSizes().addAll(s.sizes());
            // save() gerekmez: transaction içindeki entity commit'te otomatik UPDATE edilir
        }
        return changed;
    }

    private static Product toProduct(Seed s) {
        Product p = new Product();
        p.setName(s.name());
        p.setDescription(s.description());
        p.setBrand(s.brand());
        p.setPrice(new BigDecimal(s.price())); // String'den: 0.1 gibi ondalıklarda double hatası olmasın
        p.setStock(s.stock());
        p.setCategory(s.category());
        p.setImageUrl("/images/" + s.image());
        p.getColors().addAll(s.colors());
        p.getSizes().addAll(s.sizes());
        return p;
    }
}
