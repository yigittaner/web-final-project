package com.yigit.ecommerce.config;

import java.math.BigDecimal;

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
 * Örnek ürünler: uygulama açılırken products tablosu BOŞSA bir kez eklenir.
 * Böylece proje yeni bir bilgisayarda (ör. hocanın) ilk açıldığında da vitrin dolu görünür.
 * Tabloda tek bir ürün bile varsa hiçbir şey yapmaz (admin'in eklediklerine dokunmaz).
 *
 * imageUrl: frontend/public/images/ altındaki dosya. Dosya yoksa arayüz kategori ikonunu gösterir.
 */
@Component
public class DataSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final ProductRepository productRepository;

    public DataSeeder(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (productRepository.count() > 0) {
            return;
        }

        // CAMPING
        add("2-Person Dome Tent", "Waterproof (3000 mm) dome tent with two doors and quick-pitch color-coded poles. Packed weight 2.4 kg.",
                "TrailPeak", "2499.90", 12, Category.CAMPING, "tent.jpg");
        add("Mummy Sleeping Bag -5°C", "Synthetic-fill mummy bag rated to -5°C comfort, with draft collar and compression sack.",
                "NordCamp", "1349.00", 3, Category.CAMPING, "sleeping-bag.jpg");
        add("Portable Gas Stove", "Compact single-burner stove with piezo ignition. Boils 1 L of water in about 4 minutes.",
                "FlameOn", "649.50", 25, Category.CAMPING, "stove.jpg");
        add("LED Camping Lantern", "Rechargeable 400-lumen lantern with three brightness modes and a 20-hour battery.",
                "Lumio", "389.90", 0, Category.CAMPING, "lantern.jpg");

        // HIKING
        add("Waterproof Hiking Boots", "Mid-cut leather boots with a waterproof membrane and grippy Vibram-style outsole.",
                "Ridgeline", "3199.00", 8, Category.HIKING, "boots.jpg");
        add("40L Trekking Backpack", "Ventilated back panel, adjustable torso length, rain cover included.",
                "TrailPeak", "1899.00", 2, Category.HIKING, "backpack.jpg");
        add("Carbon Trekking Poles (Pair)", "Ultralight carbon poles with cork grips and quick-lock adjustment.",
                "Ridgeline", "1150.00", 15, Category.HIKING, "poles.jpg");

        // RUNNING
        add("Trail Running Shoes", "Lightweight shoes with rock plate and aggressive lugs for technical trails.",
                "Swiftfoot", "2249.90", 3, Category.RUNNING, "trail-shoes.jpg");
        add("Running Hydration Vest", "5 L vest with two soft flasks and stretch pockets for your phone and gels.",
                "Swiftfoot", "1099.00", 10, Category.RUNNING, "hydration-vest.jpg");

        // CYCLING
        add("Mountain Bike Helmet", "In-mold helmet with adjustable visor and rotational impact protection.",
                "Velox", "1499.00", 6, Category.CYCLING, "helmet.jpg");
        add("Bike Repair Multi-Tool", "16-in-1 tool with hex keys, chain breaker and tire levers.",
                "Velox", "429.90", 30, Category.CYCLING, "multitool.jpg");

        // FITNESS
        add("Adjustable Dumbbell 2-24 kg", "Change weight in seconds with the dial system. Replaces 15 pairs of dumbbells.",
                "IronCore", "4590.00", 4, Category.FITNESS, "dumbbell.jpg");
        add("Non-Slip Yoga Mat", "6 mm cushioned mat with alignment lines and a carry strap.",
                "Flowly", "549.00", 20, Category.FITNESS, "yoga-mat.jpg");

        log.info("Örnek ürünler eklendi: {} ürün", productRepository.count());
    }

    private void add(String name, String description, String brand, String price,
                     int stock, Category category, String image) {
        Product p = new Product();
        p.setName(name);
        p.setDescription(description);
        p.setBrand(brand);
        p.setPrice(new BigDecimal(price)); // String'den: 0.1 gibi ondalıklarda double hatası olmasın
        p.setStock(stock);
        p.setCategory(category);
        p.setImageUrl("/images/" + image);
        productRepository.save(p);
    }
}
