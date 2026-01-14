package com.swiftstore.swiftstore_backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@SpringBootApplication
public class SwiftStoreBackendApplication {

	public static void main(String[] args) {
		SpringApplication.run(SwiftStoreBackendApplication.class, args);
	}

	@Bean
	public WebMvcConfigurer webMvcConfigurer() {
		return new WebMvcConfigurer() {
			@Override
			public void addResourceHandlers(ResourceHandlerRegistry registry) {
				// serve uploaded files from ./uploads folder (create it if not present)
				registry.addResourceHandler("/uploads/**")
						.addResourceLocations("file:./uploads/");
			}
		};
	}
}
